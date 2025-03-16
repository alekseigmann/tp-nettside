"use client";

import { useState, useEffect } from "react";
import { trpc } from "@/server/api/trpc/client";
import { RegistrationForm } from "@/components/forms/RegistrationForm";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Users, LogIn, CheckCircle2, AlertCircle, X } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { createClient } from "@/utils/supabase/client";
import { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";

// Define the type for Registration record
interface RegistrationRecord {
  student: string;
  event: number;
  [key: string]: any;
}

interface EventRegistrationProps {
  eventId: number;
}

export function EventRegistration({ eventId }: EventRegistrationProps) {
  const [activeTab, setActiveTab] = useState<string>("registration");
  const [showParticipantsDialog, setShowParticipantsDialog] = useState(false);
  const { user, isLoading: authLoading } = useAuth();
  const supabase = createClient();

  // Get pools for this event
  const { data: pools, isLoading: loadingPools } =
    trpc.pools.getByEvent.useQuery(eventId);

  // Get registrations for this event
  const {
    data: registrations,
    isLoading: loadingRegistrations,
    refetch: refetchRegistrations,
  } = trpc.registrations.getByEvent.useQuery(eventId);

  // Get the current user's registration status
  const {
    data: userRegistration,
    isLoading: checkingRegistration,
    refetch: refetchUserRegistration,
  } = trpc.registrations.checkUserRegistration.useQuery(eventId, {
    enabled: !!user, // Only run this query if user is authenticated
  });

  // Set up real-time subscription
  useEffect(() => {
    // Subscribe to changes in the Registration table for this event
    const channel = supabase
      .channel(`registration-changes-${eventId}`)
      .on(
        "postgres_changes",
        {
          event: "*", // Listen to all events (INSERT, UPDATE, DELETE)
          schema: "public",
          table: "Registration",
          filter: `event=eq.${eventId}`, // Only for this event
        },
        (payload: RealtimePostgresChangesPayload<RegistrationRecord>) => {
          console.log("Real-time registration change:", payload);
          // Refetch registrations when changes occur
          refetchRegistrations();

          // If the current user's registration might be affected, refetch that too
          if (user) {
            const newRecordMatchesUser =
              payload.new &&
              "student" in payload.new &&
              payload.new.student === user.id;
            const oldRecordMatchesUser =
              payload.old &&
              "student" in payload.old &&
              payload.old.student === user.id;

            if (newRecordMatchesUser || oldRecordMatchesUser) {
              refetchUserRegistration();
            }
          }
        }
      )
      .subscribe();

    // Clean up subscription on unmount
    return () => {
      supabase.removeChannel(channel);
    };
  }, [eventId, user, refetchRegistrations, refetchUserRegistration, supabase]);

  const isLoading =
    authLoading ||
    loadingPools ||
    loadingRegistrations ||
    (user && checkingRegistration);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-3">
        <LoadingSpinner size={20} />
      </div>
    );
  }

  // Calculate registration stats
  const registeredCount =
    registrations?.filter((r) => r.status === "registered").length || 0;
  const waitlistCount =
    registrations?.filter((r) => r.status === "waitlist").length || 0;
  const totalCapacity =
    pools?.reduce((sum, pool) => sum + (pool.capacity || 0), 0) || 0;

  // Check if any pools exist
  const hasNoPools = !pools || pools.length === 0;

  // Registration stats mini-display
  const RegistrationStats = () => (
    <div className="flex gap-2 mb-3 text-xs">
      <div className="flex-1 bg-blue-50 border border-blue-100 rounded px-2 py-1.5">
        <div className="flex items-center gap-1 text-blue-800 font-medium">
          <Users className="h-3 w-3" />
          <span>
            Påmeldte:{" "}
            <span className="font-bold text-blue-700">{registeredCount}</span>
            {totalCapacity > 0 && (
              <span className="text-blue-600">/{totalCapacity}</span>
            )}
          </span>
        </div>
      </div>

      {waitlistCount > 0 && (
        <div className="flex-1 bg-amber-50 border border-amber-100 rounded px-2 py-1.5">
          <div className="flex items-center gap-1 text-amber-800 font-medium">
            <Users className="h-3 w-3" />
            <span>
              Venteliste:{" "}
              <span className="font-bold text-amber-700">{waitlistCount}</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );

  // If user is not authenticated, show sign-in prompt
  if (!user) {
    return (
      <div>
        <RegistrationStats />
        <div className="flex justify-center">
          <Link href="/sign-in">
            <Button size="default" className="w-full">
              <LogIn className="mr-1.5 h-4 w-4" />
              Logg inn for å melde deg på
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // Handler for registration success
  const handleRegistrationSuccess = async () => {
    // Refetch registrations to update the participants list
    await refetchRegistrations();
    // Refetch user registration status
    if (user) {
      await refetchUserRegistration();
    }
    // Switch to the participants tab to show the updated list
    setActiveTab("participants");
  };

  // Handler for unregistration success
  const handleUnregistrationSuccess = async () => {
    // Refetch registrations to update the participants list
    await refetchRegistrations();
    // Refetch user registration status
    if (user) {
      await refetchUserRegistration();
    }
    // Switch to the registration tab to allow re-registration
    setActiveTab("registration");
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold mb-2">Påmeldte</h2>

        {/* Participant avatars */}
        {registrations && registrations.length > 0 ? (
          <>
            <div
              className="flex flex-wrap gap-2 mb-3 cursor-pointer"
              onClick={() => setShowParticipantsDialog(true)}
            >
              {registrations
                .filter((r) => r.status === "registered")
                .slice(0, 10)
                .map((registration) => {
                  const student = registration.Student;
                  const isCurrentUser = user && student?.id === user.id;
                  const profileImage =
                    student?.profile_image_url || student?.avatar_url;
                  return (
                    <div
                      key={registration.id}
                      className={`relative w-12 h-12 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center ${isCurrentUser ? "ring-2 ring-tpBlue" : ""}`}
                    >
                      {profileImage ? (
                        <img
                          src={profileImage}
                          alt={`${student?.firstname} ${student?.surname}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-tpBlue text-white text-lg font-medium">
                          {student?.firstname?.charAt(0) || "?"}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>

            {/* Participant count summary */}
            <p
              className="text-gray-700 mb-4 cursor-pointer hover:underline"
              onClick={() => setShowParticipantsDialog(true)}
            >
              {registrations
                .filter((r) => r.status === "registered")
                .slice(0, 2)
                .map((r) => `${r.Student?.firstname || "Ukjent"}`)
                .join(", ")}
              {registrations.filter((r) => r.status === "registered").length >
                2 &&
                ` og ${registrations.filter((r) => r.status === "registered").length - 2} andre er påmeldt`}
            </p>

            {/* Registration stats */}
            <div
              className="bg-gray-100 rounded-lg p-4 mb-4 cursor-pointer hover:bg-gray-200 transition-colors"
              onClick={() => setShowParticipantsDialog(true)}
            >
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <h3 className="text-gray-600 text-sm mb-1">Studenter</h3>
                  <p className="font-bold text-lg">
                    {registeredCount}/{totalCapacity || "∞"}
                  </p>
                </div>
                <div className="text-center">
                  <h3 className="text-gray-600 text-sm mb-1">Venteliste</h3>
                  <p className="font-bold text-lg">
                    {waitlistCount}/{waitlistCount > 0 ? "∞" : "0"}
                  </p>
                </div>
              </div>
            </div>

            {/* Participants Dialog */}
            <Dialog
              open={showParticipantsDialog}
              onOpenChange={setShowParticipantsDialog}
            >
              <DialogContent className="sm:max-w-md">
                <DialogHeader className="flex flex-row items-center justify-between">
                  <DialogTitle>Påmeldte deltakere</DialogTitle>
                  <DialogClose className="rounded-full h-8 w-8 flex items-center justify-center hover:bg-gray-100">
                    <X className="h-4 w-4" />
                  </DialogClose>
                </DialogHeader>
                <div className="max-h-[60vh] overflow-y-auto">
                  <div className="space-y-4">
                    {/* Registered participants */}
                    <div>
                      <h3 className="font-medium text-sm mb-2 text-gray-600">
                        Påmeldte ({registeredCount})
                      </h3>
                      <div className="space-y-2">
                        {registrations
                          .filter((r) => r.status === "registered")
                          .map((registration) => {
                            const student = registration.Student;
                            const isCurrentUser =
                              user && student?.id === user.id;
                            const profileImage =
                              student?.profile_image_url || student?.avatar_url;
                            return (
                              <div
                                key={registration.id}
                                className={`flex items-center gap-3 p-2 rounded-md hover:bg-gray-50 ${isCurrentUser ? "bg-blue-50" : ""}`}
                              >
                                <div className="relative w-10 h-10 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                                  {profileImage ? (
                                    <img
                                      src={profileImage}
                                      alt={`${student?.firstname} ${student?.surname}`}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-tpBlue text-white text-lg font-medium">
                                      {student?.firstname?.charAt(0) || "?"}
                                    </div>
                                  )}
                                </div>
                                <div>
                                  <p className="font-medium">
                                    {student?.firstname} {student?.surname}
                                    {isCurrentUser && " (deg)"}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>

                    {/* Waitlist participants */}
                    {waitlistCount > 0 && (
                      <div>
                        <h3 className="font-medium text-sm mb-2 text-gray-600">
                          Venteliste ({waitlistCount})
                        </h3>
                        <div className="space-y-2">
                          {registrations
                            .filter((r) => r.status === "waitlist")
                            .map((registration) => {
                              const student = registration.Student;
                              const isCurrentUser =
                                user && student?.id === user.id;
                              const profileImage =
                                student?.profile_image_url ||
                                student?.avatar_url;
                              return (
                                <div
                                  key={registration.id}
                                  className={`flex items-center gap-3 p-2 rounded-md hover:bg-gray-50 ${isCurrentUser ? "bg-blue-50" : ""}`}
                                >
                                  <div className="relative w-10 h-10 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                                    {profileImage ? (
                                      <img
                                        src={profileImage}
                                        alt={`${student?.firstname} ${student?.surname}`}
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center bg-gray-400 text-white text-lg font-medium">
                                        {student?.firstname?.charAt(0) || "?"}
                                      </div>
                                    )}
                                  </div>
                                  <div>
                                    <p className="font-medium">
                                      {student?.firstname} {student?.surname}
                                      {isCurrentUser && " (deg)"}
                                    </p>
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            {/* User registration status */}
            {userRegistration ? (
              <div className="flex items-center gap-2 mb-4 text-sm">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                <span className="font-medium">Du er påmeldt</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 mb-4 text-sm">
                <AlertCircle className="h-5 w-5 text-gray-500" />
                <span className="font-medium">Du er ikke påmeldt</span>
              </div>
            )}
          </>
        ) : (
          <p className="text-gray-500 mb-4">Ingen påmeldte deltakere ennå</p>
        )}
      </div>

      <h2 className="text-xl font-bold mb-4">Påmelding</h2>

      {/* Registration form */}
      <RegistrationForm
        eventId={eventId}
        onRegistrationSuccess={handleRegistrationSuccess}
        onUnregistrationSuccess={handleUnregistrationSuccess}
      />
    </div>
  );
}
