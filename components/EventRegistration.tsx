"use client";

import { useState, useEffect } from "react";
import { trpc } from "@/server/api/trpc/client";
import { RegistrationForm } from "@/components/forms/RegistrationForm";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { LogIn, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { createClient } from "@/utils/supabase/client";
import { RegistrationStats } from "./registration/RegistrationStats";
import { ParticipantAvatars } from "./registration/ParticipantAvatars";
import { ParticipantsDialog } from "./registration/ParticipantsDialog";
import { useRegistrationSubscription } from "@/hooks/useRegistrationSubscription";

interface EventRegistrationProps {
  eventId: number;
}

export function EventRegistration({ eventId }: EventRegistrationProps) {
  const [showParticipantsDialog, setShowParticipantsDialog] = useState(false);
  const { user, isLoading: authLoading, refreshAuth } = useAuth();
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
  });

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

      <h2 className="text-xl font-bold mb-4">Påmelding</h2>

      <RegistrationForm
        eventId={eventId}
        onRegistrationSuccess={handleRegistrationSuccess}
        onUnregistrationSuccess={handleUnregistrationSuccess}
      />
    </div>
  );
}
