import { createCaller } from "@/server/api/root";
import { createTRPCContext } from "@/server/api/trpc/init";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "./server";

// Define user roles
export type UserRole = "user" | "admin";

// Get the current user
export const getCurrentUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return user;
});

// Check if the current user is an admin using tRPC
export const isAdmin = cache(async () => {
  try {
    const trpc = createCaller(
      await createTRPCContext({ headers: new Headers() })
    );
    return await trpc.admin.isAdmin();
  } catch (error) {
    console.error("Error checking admin status:", error);
    return false;
  }
});

// Middleware to protect admin routes
export const withAdminAuth = async () => {
  const adminStatus = await isAdmin();

  if (!adminStatus) {
    return redirect("/unauthorized");
  }
};

// Middleware to protect authenticated routes
export const withAuth = async () => {
  const user = await getCurrentUser();

  if (!user) {
    return redirect("/sign-in");
  }
};

// Function to promote a user to admin (can only be called by an admin)
export const promoteToAdmin = async (userId: string) => {
  const supabase = await createClient();
  const isUserAdmin = await isAdmin();

  if (!isUserAdmin) {
    throw new Error("Unauthorized: Only admins can promote users");
  }

  const { error } = await supabase.rpc("promote_to_admin", { user_id: userId });

  if (error) {
    throw new Error(`Failed to promote user: ${error.message}`);
  }

  return { success: true };
};

// Function to demote an admin to regular user (can only be called by an admin)
export const demoteToUser = async (userId: string) => {
  const supabase = await createClient();
  const isUserAdmin = await isAdmin();
  const currentUser = await getCurrentUser();

  if (!isUserAdmin) {
    throw new Error("Unauthorized: Only admins can demote users");
  }

  // Prevent self-demotion (last admin standing)
  if (userId === currentUser?.id) {
    throw new Error("Cannot demote yourself");
  }

  const { error } = await supabase.rpc("demote_to_user", { user_id: userId });

  if (error) {
    throw new Error(`Failed to demote user: ${error.message}`);
  }

  return { success: true };
};
