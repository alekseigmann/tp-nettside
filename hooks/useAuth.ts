"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { User } from "@supabase/supabase-js";

interface UseAuthReturn {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
  refreshAuth: () => Promise<void>;
}

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const supabase = createClient();

  const getSession = async () => {
    try {
      setIsLoading(true);

      // First, try to get the user from the current session
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        throw sessionError;
      }

      // If there's an active session, get the user details
      if (session) {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) {
          throw userError;
        }

        setUser(user);
        console.log("Authenticated user:", user?.email);
      } else {
        setUser(null);
        console.log("No active session found");
      }
    } catch (error) {
      console.error("Error getting auth session:", error);
      setError(error as Error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Expose a function to explicitly refresh the auth state
  const refreshAuth = async () => {
    return getSession();
  };

  useEffect(() => {
    // Call getSession on mount
    getSession();

    // Subscribe to auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("Auth state change event:", event);

      // When auth state changes, trigger a full refresh
      await getSession();
    });

    // Cleanup subscription on unmount
    return () => {
      subscription.unsubscribe();
    };
  }, [supabase]);

  return { user, isLoading, error, refreshAuth };
}
