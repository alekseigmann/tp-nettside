import { baseProcedure, createTRPCRouter } from "../trpc/init";
import { z } from "zod";

export const studentsRouter = createTRPCRouter({
  getAll: baseProcedure.query(async ({ ctx }) => {
    const result = await ctx.supabase.from("Student").select();
    return result.data;
  }),

  checkExists: baseProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ ctx, input }) => {
      console.log("tRPC - Checking if student exists for user:", input.userId);
      const { data, error } = await ctx.supabase
        .from("Student")
        .select("id")
        .eq("id", input.userId)
        .single();

      if (error && error.code !== "PGRST116") {
        // PGRST116 means no rows returned, which is expected if the student doesn't exist
        console.error("tRPC - Error checking student existence:", error);
        return { exists: false, error: error.message };
      }

      return { exists: !!data, error: null };
    }),

  createStudent: baseProcedure
    .input(
      z.object({
        userId: z.string(),
        firstname: z.string(),
        surname: z.string(),
        email: z.string().email(),
        year: z.number().int().min(1).max(5),
        programId: z.number().int().positive().optional(),
        specializationId: z.number().int().positive().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      console.log("tRPC - Creating student record for user:", input.userId);

      try {
        // Check if student already exists
        const { data: existingStudent } = await ctx.supabase
          .from("Student")
          .select("id")
          .eq("id", input.userId)
          .single();

        if (existingStudent) {
          console.log("tRPC - Student already exists, skipping creation");
          return {
            success: true,
            message: "Student already exists",
            studentId: input.userId,
          };
        }

        // Create student record
        const { error: studentError } = await ctx.supabase
          .from("Student")
          .insert({
            id: input.userId,
            firstname: input.firstname,
            surname: input.surname,
            email: input.email,
            year: input.year,
            created_at: new Date().toISOString(),
          });

        if (studentError) {
          console.error("tRPC - Student creation error:", studentError);
          return {
            success: false,
            message: `Failed to create student: ${studentError.message}`,
          };
        }

        // Create program membership if provided
        if (input.programId) {
          const { error: programError } = await ctx.supabase
            .from("Membership")
            .insert({
              student: input.userId,
              group: input.programId,
              role: "student",
            });

          if (programError) {
            console.error("tRPC - Program membership error:", programError);
            // Continue despite error, still consider the student creation successful
          }
        }

        // Create specialization membership if provided
        if (input.specializationId) {
          const { error: specError } = await ctx.supabase
            .from("Membership")
            .insert({
              student: input.userId,
              group: input.specializationId,
              role: "student",
            });

          if (specError) {
            console.error("tRPC - Specialization membership error:", specError);
            // Continue despite error, still consider the student creation successful
          }
        }

        console.log("tRPC - Student record created successfully");
        return {
          success: true,
          message: "Student record created successfully",
          studentId: input.userId,
        };
      } catch (error) {
        console.error("tRPC - Unexpected error creating student:", error);
        return {
          success: false,
          message: "An unexpected error occurred",
        };
      }
    }),
});
