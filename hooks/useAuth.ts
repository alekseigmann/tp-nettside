"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { User } from "@supabase/supabase-js";

interface UseAuthReturn {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
}

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const supabase = createClient();

  useEffect(() => {
    // Get the current session
    const getSession = async () => {
      try {
        setIsLoading(true);
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser();

        if (error) {
          throw error;
        }

        setUser(user);
      } catch (error) {
        console.error("Error getting auth session:", error);
        setError(error as Error);
      } finally {
        setIsLoading(false);
      }
    };

    // Call getSession on mount
    getSession();

    // Subscribe to auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      // Don't directly trust session.user - instead verify it by calling getUser()
      try {
        // When auth state changes, verify the user by fetching from Supabase Auth server
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser();

        if (error) {
          console.error("Error verifying user after auth state change:", error);
          setError(error);
          setUser(null);
        } else {
          setUser(user);
        }
      } catch (error) {
        console.error("Error in auth state change handler:", error);
        setError(error as Error);
        setUser(null);
      }
    });

    // Cleanup subscription on unmount
    return () => {
      subscription.unsubscribe();
    };
  }, [supabase]);

  return { user, isLoading, error };
}
