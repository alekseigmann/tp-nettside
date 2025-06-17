"use client";

import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useAuth } from "@/hooks/useAuth";
import { useRegistrationSubscription } from "@/hooks/useRegistrationSubscription";
import { trpc } from "@/server/api/trpc/client";
import { createClient } from "@/utils/supabase/client";
import { User } from "@supabase/supabase-js";
import { AlertCircle, CheckCircle2, LogIn, UserCog } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { RegistrationForm } from "./forms/RegistrationForm";
import { ParticipantAvatars } from "./registration/ParticipantAvatars";
import { ParticipantsDialog } from "./registration/ParticipantsDialog";
import { RegistrationStats } from "./registration/RegistrationStats";

interface EventRegistrationProps {
  eventId: number;
  user: User | null;
}

export function EventRegistration({ eventId, user }: EventRegistrationProps) {
  const [showParticipantsDialog, setShowParticipantsDialog] = useState(false);
  const { isLoading: authLoading, refreshAuth } = useAuth();
  const supabase = createClient();
  const [authVerified, setAuthVerified] = useState(false);

  // Get pools for this event
  const { data: pools, isLoading: loadingPools } =
    trpc.pools.getByEvent.useQuery(eventId, {
      refetchOnMount: true,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      staleTime: 0,
    });

  // Get registrations for this event
  const {
    data: registrations,
    isLoading: loadingRegistrations,
    refetch: refetchRegistrations,
  } = trpc.registrations.getByEvent.useQuery(eventId, {
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    staleTime: 0,
  });

  // Get the current user's registration status
  const {
    data: userRegistration,
    isLoading: checkingRegistration,
    refetch: refetchUserRegistration,
  } = trpc.registrations.checkUserRegistration.useQuery(eventId, {
    enabled: !!user,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    staleTime: 0,
    retry: 3,
  });

  console.log(user);
  // Get user profile data
  const { data: profile } = trpc.students.getProfile.useQuery(
    { userId: user?.id || "" },
    { enabled: !!user?.id }
  );

  // Function to check if a date is within the current semester
  const isWithinCurrentSemester = (dateStr?: string) => {
    if (!dateStr) return false;
    const changeDate = new Date(dateStr);
    const now = new Date();
    const currentYear = now.getFullYear();
    const isFirstSemester = now.getMonth() < 6;
    const currentSemesterStart = new Date(
      currentYear,
      isFirstSemester ? 0 : 6,
      1
    );
    return changeDate >= currentSemesterStart;
  };

  console.log(profile);
  console.log(isWithinCurrentSemester(profile?.last_year_change));

  // Check if profile needs updating - only check last_year_change
  const needsProfileUpdate =
    user &&
    (!profile?.last_year_change ||
      !isWithinCurrentSemester(profile.last_year_change));

  // Verify auth state on mount and when user changes
  useEffect(() => {
    const verifyAuth = async () => {
      try {
        if (refreshAuth) {
          await refreshAuth();
        }
        const { data } = await supabase.auth.getSession();
        setAuthVerified(true);
      } catch (error) {
        console.error("Error verifying auth:", error);
        setAuthVerified(true);
      }
    };

    verifyAuth();
  }, [refreshAuth, supabase.auth]);

  // Force refetch when component mounts
  useEffect(() => {
    if (user) {
      refetchUserRegistration();
    }
    refetchRegistrations();
  }, [user, eventId, refetchUserRegistration, refetchRegistrations]);

  // Set up real-time subscription using custom hook
  useRegistrationSubscription(
    eventId,
    user?.id,
    refetchRegistrations,
    refetchUserRegistration
  );

  // Improve loading state check: add a maximum waiting time
  const [loadingTimeout, setLoadingTimeout] = useState(false);

  const isLoading =
    (authLoading && !authVerified) ||
    loadingPools ||
    loadingRegistrations ||
    (user && checkingRegistration);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (isLoading) {
        setLoadingTimeout(true);
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [isLoading]);

  if (isLoading && !loadingTimeout) {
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

  // If user needs to update their profile, show update prompt
  if (needsProfileUpdate) {
    return (
      <div>
        <RegistrationStats
          registeredCount={registeredCount}
          waitlistCount={waitlistCount}
          totalCapacity={totalCapacity}
        />
        <div className="border rounded-lg p-4 bg-amber-50 mb-4">
          <div className="flex flex-col items-center text-center">
            <AlertCircle className="h-6 w-6 text-amber-600 mb-2" />
            <h3 className="font-medium text-amber-900 mb-1">
              Oppdater årstrinn først
            </h3>
            <p className="text-amber-800 text-sm mb-3">
              Du må oppdatere årstrinn for dette semesteret før du kan melde deg
              på arrangementer.
            </p>
            <Link href="/min-side">
              <Button variant="outline" className="bg-white">
                <UserCog className="mr-1.5 h-4 w-4" />
                Gå til min side
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // If user is not authenticated, show sign-in prompt
  if (!user && authVerified) {
    return (
      <div>
        <RegistrationStats
          registeredCount={registeredCount}
          waitlistCount={waitlistCount}
          totalCapacity={totalCapacity}
        />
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
    await refetchRegistrations();
    if (user) {
      await refetchUserRegistration();
    }
  };

  // Handler for unregistration success
  const handleUnregistrationSuccess = async () => {
    await refetchRegistrations();
    if (user) {
      await refetchUserRegistration();
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold mb-2">Påmeldte</h2>

        {registrations && registrations.length > 0 ? (
          <>
            <ParticipantAvatars
              registrations={registrations}
              currentUserId={user?.id}
              onAvatarClick={() => setShowParticipantsDialog(true)}
            />

            <RegistrationStats
              registeredCount={registeredCount}
              waitlistCount={waitlistCount}
              totalCapacity={totalCapacity}
              onClick={() => setShowParticipantsDialog(true)}
            />

            <ParticipantsDialog
              open={showParticipantsDialog}
              onOpenChange={setShowParticipantsDialog}
              registrations={registrations}
              currentUserId={user?.id}
            />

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

      <RegistrationForm
        eventId={eventId}
        onRegistrationSuccess={handleRegistrationSuccess}
        onUnregistrationSuccess={handleUnregistrationSuccess}
      />
    </div>
  );
}
