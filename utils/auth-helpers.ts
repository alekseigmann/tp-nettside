import { trpc } from "@/server/api/trpc/server";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { cache } from "react";

// Use React's cache to memoize the result
export const getUserData = cache(async () => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  const isAuthenticated = !error && !!data?.user;
  let student = null;

  if (isAuthenticated && data.user.id) {
    try {
      // Fetch student data using tRPC
      student = await trpc.students.getProfile({ userId: data.user.id });
    } catch (error) {
      console.error("Error fetching student data:", error);
    }
  }

  let isAdmin = false;
  if (data?.user?.id) {
    isAdmin = await trpc.admin.isAdmin();
  }

  return {
    user: data?.user || null,
    isAuthenticated,
    isAdmin,
    student,
    error,
  };
});

// Helper for checking if email is newly confirmed
export const checkEmailConfirmation = () => {
  const cookieStore = cookies();
  const isNewlyConfirmed = cookieStore.get("newly_confirmed")?.value === "true";

  if (isNewlyConfirmed) {
    // Clear the cookie
    cookies().set("newly_confirmed", "", { maxAge: 0 });
  }

  return isNewlyConfirmed;
};
