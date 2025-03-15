import { z } from "zod";
import { baseProcedure, createTRPCRouter } from "../trpc/init";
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
});
