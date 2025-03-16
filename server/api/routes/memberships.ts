import { z } from "zod";
import {
  baseProcedure,
  createTRPCRouter,
  protectedProcedure,
} from "../trpc/init";
import { handleSupabaseError } from "@/server/errorHandlers";
import { TRPCError } from "@trpc/server";

// Create schemas for membership operations
const MembershipSchema = z.object({
  id: z.number().optional(),
  student: z.string(),
  group: z.number(),
  role: z.string().optional(),
});

export const membershipsRouter = createTRPCRouter({
  // Get all memberships for a student
  getByStudent: baseProcedure
    .input(z.object({ student: z.string() }))
    .query(async ({ ctx, input }) => {
      const result = await ctx.supabase
        .from("Membership")
        .select(
          `
          *,
          Group(*)
        `
        )
        .eq("student", input.student);

      if (result.error) handleSupabaseError(result.error);
      return result.data;
    }),

  // Get all groups for the authenticated user
  getMyGroups: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "You must be logged in to access your groups",
      });
    }

    const userId = ctx.user.id;
    console.log("[TRPC] Getting groups for authenticated user:", userId);

    // The Student.id is the same as auth user.id in this application
    const studentId = userId;

    try {
      // Get membership groups for the student
      const membershipResult = await ctx.supabase
        .from("Membership")
        .select("group")
        .eq("student", studentId);

      if (membershipResult.error) {
        console.error(
          "[TRPC] Error fetching memberships:",
          membershipResult.error
        );
        handleSupabaseError(membershipResult.error);
      }

      if (!membershipResult.data || membershipResult.data.length === 0) {
        console.log("[TRPC] No memberships found for student:", studentId);
        return []; // No memberships found
      }

      // Extract group IDs
      const groupIds = membershipResult.data.map((m) => m.group);
      console.log("[TRPC] Found group IDs:", groupIds);

      // Fetch the complete group details
      const result = await ctx.supabase
        .from("Group")
        .select("*")
        .in("id", groupIds);

      if (result.error) {
        console.error("[TRPC] Error fetching groups:", result.error);
        handleSupabaseError(result.error);
      }

      console.log(
        "[TRPC] Successfully fetched groups for user:",
        result.data?.length || 0,
        "groups found"
      );

      return result.data || [];
    } catch (err) {
      console.error("[TRPC] Unexpected error in getMyGroups:", err);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch groups",
        cause: err,
      });
    }
  }),

  // Create a new membership
  create: baseProcedure
    .input(MembershipSchema)
    .mutation(async ({ ctx, input }) => {
      const result = await ctx.supabase
        .from("Membership")
        .insert([
          {
            student: input.student,
            group: input.group,
            role: input.role || "student",
          },
        ])
        .select();

      if (result.error) handleSupabaseError(result.error);
      return result.data;
    }),

  // Create memberships for a student joining a study program and optionally a specialization
  assignStudyProgram: baseProcedure
    .input(
      z.object({
        student: z.string(),
        programId: z.number(),
        specializationId: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // First add the student to the program
      const programResult = await ctx.supabase
        .from("Membership")
        .insert([
          {
            student: input.student,
            group: input.programId,
            role: "student",
          },
        ])
        .select();

      if (programResult.error) handleSupabaseError(programResult.error);

      // If a specialization is provided, add the student to that as well
      if (input.specializationId) {
        const specResult = await ctx.supabase
          .from("Membership")
          .insert([
            {
              student: input.student,
              group: input.specializationId,
              role: "student",
            },
          ])
          .select();

        if (specResult.error) handleSupabaseError(specResult.error);
      }

      return { success: true };
    }),

  // Get both study program and specialization for a student in a single call
  getStudentProgramAndSpecialization: baseProcedure
    .input(z.object({ student: z.string() }))
    .query(async ({ ctx, input }) => {
      console.log(
        "[TRPC] Getting program and specialization for student:",
        input.student
      );

      try {
        // Get all memberships with their associated groups
        const result = await ctx.supabase
          .from("Membership")
          .select(
            `
            *,
            Group(*)
          `
          )
          .eq("student", input.student);

        if (result.error) handleSupabaseError(result.error);

        if (!result.data || result.data.length === 0) {
          console.log(
            "[TRPC] No memberships found for student:",
            input.student
          );
          return { program: null, specialization: null };
        }

        // Filter memberships into program (no parent) and specialization (has parent)
        let program = null;
        let specialization = null;

        for (const membership of result.data) {
          if (membership.Group) {
            if (membership.Group.parent_group === null) {
              // This is a program (top-level group)
              program = membership;
            } else {
              // This is a specialization (has parent)
              specialization = membership;
            }
          }
        }

        console.log("[TRPC] Found program:", program?.Group?.name || "None");
        console.log(
          "[TRPC] Found specialization:",
          specialization?.Group?.name || "None"
        );

        return { program, specialization };
      } catch (err) {
        console.error(
          "[TRPC] Unexpected error in getStudentProgramAndSpecialization:",
          err
        );
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch program and specialization",
          cause: err,
        });
      }
    }),
});
