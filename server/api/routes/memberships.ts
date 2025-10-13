import { handleSupabaseError } from "@/server/errorHandlers";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc/init";

// Create schemas for membership operations
const MembershipSchema = z.object({
  id: z.number().optional(),
  student: z.string(),
  group: z.number(),
  role: z.string().optional(),
});

export const membershipsRouter = createTRPCRouter({
  // Get all memberships for a student
  getByStudent: protectedProcedure
    .input(z.object({ student: z.string() }))
    .query(async ({ ctx, input }) => {
      const result = await ctx.supabase
        .from("Membership")
        .select(`*, Group(*)`)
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
        return []; // No memberships found
      }

      // Extract group IDs
      const groupIds = membershipResult.data.map((m) => m.group);

      // Fetch the complete group details
      const result = await ctx.supabase
        .from("Group")
        .select("*")
        .in("id", groupIds);

      if (result.error) {
        console.error("[TRPC] Error fetching groups:", result.error);
        handleSupabaseError(result.error);
      }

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
  create: protectedProcedure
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
  assignStudyProgram: protectedProcedure
    .input(
      z.object({
        student: z.string(),
        programId: z.number(),
        specializationId: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Get all current specialization memberships for this student
      const currentSpecializations = await ctx.supabase
        .from("Membership")
        .select("*, Group(*)")
        .eq("student", input.student)
        .not("Group.parent_group", "is", null);

      if (currentSpecializations.error)
        handleSupabaseError(currentSpecializations.error);

      // If there are existing specializations, delete them
      if (
        currentSpecializations.data &&
        currentSpecializations.data.length > 0
      ) {
        if (currentSpecializations.data[0].last_changed) {
          const lastChanged = new Date(
            currentSpecializations.data[0].last_changed
          );

          // Get current date and last changed date's month
          const currentDate = new Date();
          const currentMonth = currentDate.getMonth();
          const lastChangedMonth = lastChanged.getMonth();

          // Check if both dates are in same semester period (Jan-Jun or Jul-Dec)
          const inSameSemester =
            ((currentMonth <= 5 && lastChangedMonth <= 5) || // Jan-Jun semester
              (currentMonth >= 6 && lastChangedMonth >= 6)) && // Jul-Dec semester
            currentDate.getFullYear() === lastChanged.getFullYear();

          if (inSameSemester) {
            throw new TRPCError({
              code: "BAD_REQUEST",
              message:
                "Spesialisering og studieretning kan kun endres en gang per semester",
            });
          }
        }

        const deleteResult = await ctx.supabase
          .from("Membership")
          .delete()
          .eq("student", input.student)
          .in(
            "group",
            currentSpecializations.data.map((m) => m.group)
          );

        if (deleteResult.error) handleSupabaseError(deleteResult.error);
      }

      // First add/update the student to the program
      const programResult = await ctx.supabase
        .from("Membership")
        .upsert([
          {
            student: input.student,
            group: input.programId,
            role: "student",
          },
        ])
        .eq("student", input.student)
        .eq("group", input.programId)
        .select();

      if (programResult.error) handleSupabaseError(programResult.error);

      // If a new specialization is provided, add it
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
  getStudentProgramAndSpecialization: protectedProcedure
    .input(z.object({ student: z.string() }))
    .query(async ({ ctx, input }) => {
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

  resetLastChangedByStudentId: protectedProcedure
    .input(z.object({ studentId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const { studentId } = input;

      // Update all memberships for this student, setting last_changed to null
      const { error } = await ctx.supabase
        .from("Membership")
        .update({ last_changed: null })
        .eq("student", studentId);

      if (error) {
        console.error("[TRPC] Error resetting last_changed fields:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to reset last_changed fields",
        });
      }

      return { success: true };
    }),
});
