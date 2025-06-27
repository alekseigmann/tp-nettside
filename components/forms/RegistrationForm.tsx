"use client";

import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { trpc } from "@/server/api/trpc/client";
import { format } from "date-fns";
import { AlertTriangle } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";

interface RegistrationFormProps {
  event: any; // Using any to avoid importing full event type
  onRegistrationSuccess?: () => Promise<void>;
  onUnregistrationSuccess?: () => Promise<void>;
}

export function RegistrationForm({
  event,
  onRegistrationSuccess,
  onUnregistrationSuccess,
}: RegistrationFormProps) {
  const [selectedPool, setSelectedPool] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showUnregisterDialog, setShowUnregisterDialog] = useState(false);
  const eventId = event.id;

  const isOpenEvent = event?.total_capacity !== null;

  // Get pools for this event (only if it's not an open event)
  const { data: pools, isLoading: loadingPools } =
    trpc.pools.getByEvent.useQuery(eventId, {
      enabled: !isOpenEvent,
      refetchOnMount: true,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      staleTime: 0, // Consider data always stale
      retry: 3,
    });

  // Get registration count (only for open events)
  const { data: registrationCount, isLoading: loadingCount } =
    trpc.registrations.getRegistrationCountByEvent.useQuery(eventId, {
      enabled: isOpenEvent,
      refetchOnMount: true,
      staleTime: 0,
      retry: 3,
    });

  // Get the current user's registration status
  const {
    data: userRegistration,
    isLoading: checkingRegistration,
    refetch: refetchUserRegistration,
  } = trpc.registrations.checkUserRegistration.useQuery(eventId, {
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    staleTime: 0, // Consider data always stale
    retry: 3,
  });

  // Get the current user's groups
  const { data: userGroups, isLoading: loadingUserGroups } =
    trpc.memberships.getMyGroups.useQuery(undefined, {
      refetchOnMount: true,
      staleTime: 0,
      retry: 2,
    });

  // Get the current user's student profile (for year)
  const { data: studentProfile, isLoading: loadingStudentProfile } =
    trpc.students.getMine.useQuery(undefined, {
      enabled: !!userGroups, // Only run if user is logged in
      refetchOnMount: true,
      staleTime: 0,
      retry: 2,
    });

  // Get all groups to display group names
  const { data: allGroups, isLoading: loadingAllGroups } =
    trpc.groups.getAll.useQuery(undefined, {
      refetchOnMount: true,
      staleTime: 0,
      retry: 2,
    });

  // Force refetch on component mount
  useEffect(() => {
    // Add a small delay to avoid race conditions
    const timer = setTimeout(() => {
      refetchUserRegistration();
    }, 100);

    return () => clearTimeout(timer);
  }, [eventId, refetchUserRegistration]);

  // Timeout for loading state
  const [loadingTimeout, setLoadingTimeout] = useState(false);
  const isLoading =
    loadingPools ||
    checkingRegistration ||
    loadingUserGroups ||
    loadingStudentProfile ||
    loadingAllGroups ||
    loadingCount;

  useEffect(() => {
    // If still loading after 3 seconds, force loading state to false
    const timer = setTimeout(() => {
      if (isLoading) {
        setLoadingTimeout(true);
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [isLoading]);

  // Register mutation
  const registerMutation = trpc.registrations.createRegistration.useMutation({
    onSuccess: async () => {
      toast.success("Du er nå påmeldt arrangementet");

      try {
        // Wait for registration update to complete
        await refetchUserRegistration();

        // Add a small delay to ensure data is properly updated in the database
        await new Promise((resolve) => setTimeout(resolve, 300));

        setIsSubmitting(false);

        // Call the success callback if provided
        if (onRegistrationSuccess) {
          await onRegistrationSuccess();
        }
      } catch (err) {
        console.error("Error refreshing after registration:", err);
        setIsSubmitting(false);
      }
    },
    onError: (error) => {
      toast.error(`Feil ved påmelding: ${error.message}`);
      setIsSubmitting(false);
    },
  });

  // Unregister mutation
  const unregisterMutation = trpc.registrations.cancelRegistration.useMutation({
    onSuccess: (data) => {
      toast.success("Du er nå avmeldt arrangementet");

      // Force a complete refetch of user registration status
      setTimeout(async () => {
        try {
          await refetchUserRegistration();

          // Call appropriate callback
          if (onUnregistrationSuccess) {
            await onUnregistrationSuccess();
          } else if (onRegistrationSuccess) {
            // Fallback to onRegistrationSuccess if onUnregistrationSuccess is not provided
            await onRegistrationSuccess();
          }
        } catch (err) {
          console.error("Error refreshing after unregistration:", err);
        }
      }, 500);

      setIsSubmitting(false);
    },
    onError: (error) => {
      console.error("Unregistration error:", error);
      toast.error(`Feil ved avmelding: ${error.message}`);
      setIsSubmitting(false);
    },
  });

  // Automatically select the best pool for the user
  const getBestPool = () => {
    if (!eligibleActivePools || eligibleActivePools.length === 0) return null;

    // If there's only one pool, use that
    if (eligibleActivePools.length === 1) return eligibleActivePools[0].id;

    // Otherwise, try to find a pool with available capacity
    const poolWithCapacity = eligibleActivePools.find((pool) => {
      const registeredCount =
        pool.registrations?.filter((r: any) => r.status === "registered")
          .length || 0;
      return pool.capacity === null || registeredCount < pool.capacity;
    });

    // If found a pool with capacity, use that
    if (poolWithCapacity) return poolWithCapacity.id;

    // Otherwise, just use the first pool (user will be waitlisted)
    return eligibleActivePools[0].id;
  };

  const handleRegister = () => {
    setIsSubmitting(true);

    if (isOpenEvent) {
      // For open events, no pool is needed
      registerMutation.mutate({
        event: eventId,
      });
      return;
    }

    // For pool-based events, get the best pool automatically
    const bestPool = getBestPool();

    if (!bestPool) {
      toast.error("Ingen tilgjengelige påmeldingspooler funnet");
      setIsSubmitting(false);
      return;
    }

    registerMutation.mutate({
      event: eventId,
      pool: bestPool,
    });
  };

  const handleUnregister = () => {
    if (!userRegistration?.id) {
      toast.error("Ingen påmelding funnet");
      return;
    }

    // Show the confirmation dialog
    setShowUnregisterDialog(true);
  };

  const handleConfirmUnregister = () => {
    if (!userRegistration?.id) return;

    setIsSubmitting(true);
    unregisterMutation.mutate(userRegistration.id);
    setShowUnregisterDialog(false);
  };

  if (isLoading && !loadingTimeout) {
    return (
      <div className="flex justify-center items-center py-2">
        <LoadingSpinner size={20} />
      </div>
    );
  }

  // Check if any pools exist
  const hasNoPools = !pools || pools.length === 0;

  // Check if all pools are full (no capacity left)
  const allPoolsFull = pools?.every((pool) => {
    const registeredCount =
      pool.registrations?.filter((r: any) => r.status === "registered")
        .length || 0;
    return pool.capacity !== null && registeredCount >= pool.capacity;
  });

  // Check if user is eligible for any pools
  const userEligiblePools =
    pools?.filter((pool) => {
      // Check year restriction first
      if (
        pool.year_restriction &&
        studentProfile?.year !== pool.year_restriction
      ) {
        return false;
      }

      // If no permission groups, everyone can register (after year check)
      if (pool.permission_group === null || !pool.permission_group) {
        return true;
      }

      // Special case: If the pool or related group is named "Alle", everyone can register
      if (pool.name === "Alle" || pool.Group?.name === "Alle") {
        return true;
      }

      // Check if user is in the required permission group
      return userGroups?.some((group) => group.id === pool.permission_group);
    }) || [];

  const noEligiblePools = userEligiblePools.length === 0 && !hasNoPools;

  // Get active pools (pools that are currently open for registration)
  const now = new Date();
  const activePools =
    pools?.filter((pool) => {
      if (!pool.activation_date) return true;
      const activationDate = new Date(pool.activation_date);
      return activationDate <= now;
    }) || [];

  const noActivePools = activePools.length === 0 && !hasNoPools;

  // Get eligible active pools (intersection of eligible and active)
  const eligibleActivePools = userEligiblePools.filter((pool) => {
    if (!pool.activation_date) return true;
    const activationDate = new Date(pool.activation_date);
    return activationDate <= now;
  });

  // If user is already registered, show unregister button (highest priority)
  if (userRegistration) {
    const registeredPool = pools?.find((p) => p.id === userRegistration.pool);
    const poolGroup = registeredPool?.permission_group
      ? allGroups?.find((g) => g.id === registeredPool.permission_group)
      : null;

    return (
      <>
        <Button
          variant="outline"
          size="default"
          className="w-full border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700"
          onClick={handleUnregister}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <LoadingSpinner size="sm" className="mr-1.5" />
          ) : null}
          Meld meg av
        </Button>

        {/* Unregister Confirmation Dialog */}
        <AlertDialog
          open={showUnregisterDialog}
          onOpenChange={setShowUnregisterDialog}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Bekreft avmelding</AlertDialogTitle>
              <AlertDialogDescription>
                Er du sikker på at du vil melde deg av dette arrangementet?
                {userRegistration.status === "waitlist" &&
                  " Du står for øyeblikket på venteliste."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Avbryt</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleConfirmUnregister}
                className="bg-red-600 hover:bg-red-700"
              >
                {isSubmitting ? (
                  <LoadingSpinner size="sm" className="mr-1.5" />
                ) : null}
                Meld meg av
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </>
    );
  }

  // Logic for OPEN events
  if (isOpenEvent) {
    const isFull =
      event.total_capacity !== null &&
      registrationCount !== undefined &&
      registrationCount >= event.total_capacity;

    if (isFull) {
      return (
        <div className="text-center">
          <p className="text-sm text-gray-600 mb-3">
            Alle plasser er fylt opp, men du kan melde deg på for å komme på
            venteliste.
          </p>
          <Button
            size="default"
            className="w-full bg-tpBlue text-white hover:bg-tpBlue/90"
            onClick={handleRegister}
            disabled={isSubmitting}
          >
            {isSubmitting ? <LoadingSpinner className="mr-2" /> : null}
            Meld deg på venteliste
          </Button>
          <p className="text-xs text-gray-500 mt-2">
            Ved å melde deg på arrangementet samtykker du til{" "}
            <a href="#" className="text-tpBlue hover:underline">
              arrangementsreglene
            </a>
          </p>
        </div>
      );
    }

    return (
      <div className="text-center">
        <Button
          variant="outline"
          size="default"
          className="w-full bg-tpBlue text-white hover:bg-white hover:text-tpBlue border-tpBlue"
          onClick={handleRegister}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <LoadingSpinner
              className="mr-2 bg-white text-tpBlue hover:bg-white hover:text-tpBlue"
              size={20}
            />
          ) : null}
          Meld deg på
        </Button>
        <p className="text-xs text-gray-500 mt-2">
          Ved å melde deg på arrangementet samtykker du til{" "}
          <a href="#" className="text-tpBlue hover:underline">
            arrangementsreglene
          </a>
        </p>
      </div>
    );
  }

  // Logic for POOL-BASED events
  // Check if any pools exist
  if (hasNoPools) {
    return (
      <div className="text-center">
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
          <div className="flex items-start gap-3">
            <div className="text-amber-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-medium text-amber-800 mb-1">NB!</h3>
              <p className="text-sm text-amber-700">
                Dette arrangementet har ingen påmeldingspooler ennå.
              </p>
            </div>
          </div>
        </div>
        <Button size="default" className="w-full" disabled={true}>
          Påmelding ikke tilgjengelig
        </Button>
      </div>
    );
  }

  // If user is not eligible for any pools
  if (noEligiblePools) {
    return (
      <div className="text-center">
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
          <div className="flex items-start gap-3">
            <div className="text-amber-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-medium text-amber-800 mb-1">NB!</h3>
              <p className="text-sm text-amber-700">
                Dette arrangementet er kun tilgjengelig for studenter i bestemte
                studieprogram eller grupper.
              </p>
            </div>
          </div>
        </div>
        <Button size="default" className="w-full" disabled={true}>
          Du kan ikke melde deg på
        </Button>
      </div>
    );
  }

  // If no active pools
  if (noActivePools) {
    // Find the earliest activation date
    const earliestPool = pools
      ?.filter((pool) => pool.activation_date)
      .sort(
        (a, b) =>
          new Date(a.activation_date!).getTime() -
          new Date(b.activation_date!).getTime()
      )[0];

    return (
      <div className="text-center">
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
          <div className="flex items-start gap-3">
            <div className="text-amber-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-medium text-amber-800 mb-1">NB!</h3>
              <p className="text-sm text-amber-700">
                {earliestPool?.activation_date ? (
                  <>
                    Påmeldingen åpner{" "}
                    {format(
                      new Date(earliestPool.activation_date),
                      "dd.MM.yy HH:mm"
                    )}
                  </>
                ) : (
                  "Påmeldingen har ikke åpnet ennå."
                )}
              </p>
            </div>
          </div>
        </div>
        <Button size="default" className="w-full" disabled={true}>
          Påmelding ikke åpen
        </Button>
      </div>
    );
  }

  // If all pools are full
  if (allPoolsFull) {
    return (
      <div className="text-center">
        <p className="text-sm text-gray-600 mb-3">
          Alle plasser er fylt opp, men du kan melde deg på for å komme på
          venteliste.
        </p>
        <Button
          size="default"
          className="w-full bg-tpBlue text-white hover:bg-tpBlue/90"
          onClick={handleRegister}
          disabled={isSubmitting || eligibleActivePools.length === 0}
        >
          {isSubmitting ? <LoadingSpinner className="mr-2" /> : null}
          Meld deg på venteliste
        </Button>
        <p className="text-xs text-gray-500 mt-2">
          Ved å melde deg på arrangementet samtykker du til{" "}
          <a href="#" className="text-tpBlue hover:underline">
            arrangementsreglene
          </a>
        </p>
      </div>
    );
  }

  // Normal registration form
  return (
    <div className="text-center">
      <Button
        variant="outline"
        size="default"
        className="w-full bg-tpBlue text-white hover:bg-white hover:text-tpBlue border-tpBlue"
        onClick={handleRegister}
        disabled={isSubmitting || eligibleActivePools.length === 0}
      >
        {isSubmitting ? (
          <LoadingSpinner
            className="mr-2 bg-white text-tpBlue hover:bg-white hover:text-tpBlue"
            size={20}
          />
        ) : null}
        Meld deg på
      </Button>
      <p className="text-xs text-gray-500 mt-2">
        Ved å melde deg på arrangementet samtykker du til{" "}
        <a href="#" className="text-tpBlue hover:underline">
          arrangementsreglene
        </a>
      </p>
    </div>
  );
}
