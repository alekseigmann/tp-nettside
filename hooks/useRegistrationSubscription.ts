import { useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";

interface RegistrationRecord {
  student: string;
  event: number;
  [key: string]: any;
}

export function useRegistrationSubscription(
  eventId: number,
  userId: string | undefined,
  refetchRegistrations: () => void,
  refetchUserRegistration: () => void
) {
  const supabase = createClient();

  useEffect(() => {
    const channel = supabase
      .channel(`registration-changes-${eventId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "Registration",
          filter: `event=eq.${eventId}`,
        },
        (payload: RealtimePostgresChangesPayload<RegistrationRecord>) => {
          // Refetch registrations when changes occur
          refetchRegistrations();

          // If the current user's registration might be affected, refetch that too
          if (userId) {
            const newRecordMatchesUser =
              payload.new &&
              "student" in payload.new &&
              payload.new.student === userId;
            const oldRecordMatchesUser =
              payload.old &&
              "student" in payload.old &&
              payload.old.student === userId;

            if (newRecordMatchesUser || oldRecordMatchesUser) {
              refetchUserRegistration();
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [
    eventId,
    userId,
    refetchRegistrations,
    refetchUserRegistration,
    supabase,
  ]);
}
