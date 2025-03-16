import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc/init";
import { TRPCError } from "@trpc/server";

// Type for user with role
type UserWithRole = {
  id: string;
  role: string;
  created_at: string;
  auth_users?: {
    email: string;
  } | null;
};

export const adminRouter = createTRPCRouter({
  // Get all users with their roles
  getUsers: protectedProcedure.query(async ({ ctx }) => {
    // First check if the current user is an admin
    const { data: currentUserRole, error: roleError } = await ctx.supabase
      .from("user_roles")
      .select("role")
      .eq("id", ctx.user.id)
      .single();

    if (roleError || currentUserRole?.role !== "admin") {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "Only admins can access user management",
      });
    }

    // Fetch all users with their roles
    const { data: users, error } = await ctx.supabase
      .from("user_roles")
      .select(
        `
        id,
        role,
        created_at,
        auth_users:id (email)
      `
      )
      .order("created_at", { ascending: false });

    if (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch users",
        cause: error,
      });
    }

    // Transform the data to handle the auth_users property correctly
    return (
      users?.map((user) => ({
        id: user.id,
        role: user.role,
        created_at: user.created_at,
        auth_users:
          user.auth_users &&
          Array.isArray(user.auth_users) &&
          user.auth_users.length > 0
            ? { email: user.auth_users[0].email }
            : null,
      })) || []
    );
  }),

  // Promote a user to admin
  promoteToAdmin: protectedProcedure
    .input(z.object({ userId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      // Check if the current user is an admin
      const { data: currentUserRole, error: roleError } = await ctx.supabase
        .from("user_roles")
        .select("role")
        .eq("id", ctx.user.id)
        .single();

      if (roleError || currentUserRole?.role !== "admin") {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Only admins can promote users",
        });
      }

      // Call the RPC function to promote the user
      const { error } = await ctx.supabase.rpc("promote_to_admin", {
        user_id: input.userId,
      });

      if (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to promote user",
          cause: error,
        });
      }

      return { success: true };
    }),

  // Demote an admin to regular user
  demoteToUser: protectedProcedure
    .input(z.object({ userId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      // Check if the current user is an admin
      const { data: currentUserRole, error: roleError } = await ctx.supabase
        .from("user_roles")
        .select("role")
        .eq("id", ctx.user.id)
        .single();

      if (roleError || currentUserRole?.role !== "admin") {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Only admins can demote users",
        });
      }

      // Prevent self-demotion
      if (input.userId === ctx.user.id) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Cannot demote yourself",
        });
      }

      // Call the RPC function to demote the user
      const { error } = await ctx.supabase.rpc("demote_to_user", {
        user_id: input.userId,
      });

      if (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to demote user",
          cause: error,
        });
      }

      return { success: true };
    }),

  // Check if the current user is an admin
  isAdmin: protectedProcedure.query(async ({ ctx }) => {
    console.log("isAdmin check - User ID:", ctx.user.id);

    const { data, error } = await ctx.supabase
      .from("user_roles")
      .select("role")
      .eq("id", ctx.user.id)
      .single();

    if (error) {
      console.error("isAdmin check - Error:", error);
      return false;
    }

    console.log("isAdmin check - Role data:", data);
    return data?.role === "admin";
  }),
});
