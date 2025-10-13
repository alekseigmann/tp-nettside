import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  adminProcedure,
  createTRPCRouter,
  protectedProcedure,
} from "../trpc/init";
import { INTERNAL_ROLE_VALUES } from "@/lib/internalRoles";

// Type for user with role
type UserWithRole = {
  id: string;
  role: string;
  created_at: string;
  auth_users?: {
    email: string;
  } | null;
};

// Define the possible internal roles enum
const InternalRoleEnum = z.enum(INTERNAL_ROLE_VALUES);

export type InternalRole = z.infer<typeof InternalRoleEnum>;

export const adminRouter = createTRPCRouter({
  // Get all users with their roles
  getUsers: adminProcedure.query(async ({ ctx }) => {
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
  promoteToAdmin: adminProcedure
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
  demoteToUser: adminProcedure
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
  isAdmin: protectedProcedure.query(async ({ ctx }) => ctx.user.isAdmin),

  // Check admin status for any user by userId
  getUserAdminStatus: adminProcedure
    .input(z.object({ userId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      // First check if the current user is an admin
      const { data: currentUserRole, error: roleError } = await ctx.supabase
        .from("user_roles")
        .select("role")
        .eq("id", ctx.user.id)
        .single();

      if (roleError || currentUserRole?.role !== "admin") {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Only admins can check other users' status",
        });
      }

      const { data, error } = await ctx.supabase
        .from("user_roles")
        .select("role")
        .eq("id", input.userId)
        .single();

      if (error) {
        if (error.code === "PGRST116") {
          // No rows found
          return { isAdmin: false };
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to check admin status",
          cause: error,
        });
      }

      return { isAdmin: data?.role === "admin" };
    }),

  // Add or update internal role for a user
  updateInternalRole: adminProcedure
    .input(
      z.object({
        studentId: z.string().uuid(),
        role: InternalRoleEnum,
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Check if the current user is an admin
      const { data: currentUserRole, error: roleError } = await ctx.supabase
        .from("user_roles")
        .select("role")
        .eq("id", ctx.user.id)
        .single();

      if (roleError) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Only admins can update internal roles",
        });
      }

      if (currentUserRole?.role !== "admin") {
        console.error("[TRPC] User is not an admin:", ctx.user.id);
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Only admins can update internal roles",
        });
      }

      const supabaseClient = ctx.supabaseAdmin ?? ctx.supabase;

      if (!ctx.supabaseAdmin) {
        console.warn(
          "[TRPC] SUPABASE_SERVICE_ROLE_KEY missing - falling back to session client for internal role update"
        );
      }

      // Update the internal role directly - skipping the admin role check
      // since this is typically called right after promoting to admin
      try {
        console.log(
          "[TRPC] Directly updating internal role for:",
          input.studentId
        );

        // First check if the entry already exists
        const { data: existingRoleEntry, error: checkError } =
          await supabaseClient
            .from("internal_roles")
            .select("*")
            .eq("student_id", input.studentId)
            .maybeSingle();

        if (checkError) {
          console.error("[TRPC] Error checking if role exists:", checkError);
        }

        let result;

        // If entry exists, update it
        if (existingRoleEntry) {
          const { data, error } = await supabaseClient
            .from("internal_roles")
            .update({ role: input.role })
            .eq("student_id", input.studentId)
            .select();
          result = { data, error };
        }
        // Otherwise insert a new one
        else {
          const { data, error } = await supabaseClient
            .from("internal_roles")
            .insert({
              student_id: input.studentId,
              role: input.role,
            })
            .select();
          result = { data, error };
        }

        if (result.error) {
          console.error(
            "[TRPC] Failed to update/insert internal role:",
            result.error
          );
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: `Failed to update internal role: ${result.error.message}`,
            cause: result.error,
          });
        }

        return { success: true, data: result.data };
      } catch (error) {
        console.error("[TRPC] Unexpected error updating internal role:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Failed to update internal role: ${error instanceof Error ? error.message : "Unknown error"}`,
          cause: error,
        });
      }
    }),

  // Remove admin status and internal role
  removeAdminWithInternalRole: adminProcedure
    .input(z.object({ studentId: z.string().uuid() }))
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
          message: "Only admins can remove admin status",
        });
      }

      // Prevent self-removal
      if (input.studentId === ctx.user.id) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Cannot remove yourself as admin",
        });
      }

      const supabaseClient = ctx.supabaseAdmin ?? ctx.supabase;

      if (!ctx.supabaseAdmin) {
        console.warn(
          "[TRPC] SUPABASE_SERVICE_ROLE_KEY missing - falling back to session client for internal role removal"
        );
      }

      // Remove admin role
      const { error: adminError } = await ctx.supabase
        .from("user_roles")
        .delete()
        .eq("id", input.studentId)
        .eq("role", "admin");

      if (adminError) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to remove admin role",
          cause: adminError,
        });
      }

      // Also remove internal role
      const { error: roleError2 } = await supabaseClient
        .from("internal_roles")
        .delete()
        .eq("student_id", input.studentId);

      if (roleError2) {
        console.error("Error removing internal role:", roleError2);
        // Don't throw here, consider it a partial success
      }

      return { success: true };
    }),

  // Sync internal roles with admin roles
  syncInternalRolesWithAdminRoles: adminProcedure.mutation(async ({ ctx }) => {
    // Check if the current user is an admin
    const { data: currentUserRole, error: roleError } = await ctx.supabase
      .from("user_roles")
      .select("role")
      .eq("id", ctx.user.id)
      .single();

    if (roleError || currentUserRole?.role !== "admin") {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "Only admins can synchronize roles",
      });
    }

    try {
      // 1. Get all users with internal roles
      const { data: internalRoleUsers, error: internalError } =
        await ctx.supabase.from("internal_roles").select("student_id, role");

      if (internalError) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch internal roles",
          cause: internalError,
        });
      }

      // 2. Get all users with admin roles
      const { data: adminUsers, error: adminError } = await ctx.supabase
        .from("user_roles")
        .select("id")
        .eq("role", "admin");

      if (adminError) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch admin users",
          cause: adminError,
        });
      }

      // 3. Find users with internal roles but no admin role
      const adminIds = adminUsers?.map((user) => user.id) || [];
      const missingAdminUsers = internalRoleUsers?.filter(
        (user) => !adminIds.includes(user.student_id)
      );

      // 4. Add admin role for these users
      if (missingAdminUsers && missingAdminUsers.length > 0) {
        const inserts = missingAdminUsers.map((user) => ({
          id: user.student_id,
          role: "admin",
        }));

        const { error } = await ctx.supabase.from("user_roles").upsert(inserts);

        if (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to add missing admin roles",
            cause: error,
          });
        }
      }

      return {
        success: true,
        syncedCount: missingAdminUsers?.length || 0,
      };
    } catch (error) {
      console.error("Error in syncInternalRolesWithAdminRoles:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to synchronize roles",
        cause: error,
      });
    }
  }),
});
