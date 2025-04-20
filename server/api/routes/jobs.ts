import { handleSupabaseError } from "@/server/errorHandlers";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  baseProcedure,
  createTRPCRouter,
  protectedProcedure,
  adminProcedure,
} from "../trpc/init";

// Define the schema for job ad creation
const createJobSchema = z.object({
  header: z.string().min(1, "Header is required"),
  description: z.string().optional(),
  position: z.string().optional(),
  location: z.string().optional(),
  deadline: z.string().optional(),
  company: z.number().optional(),
  contact_info: z.string().optional(),
  search_url: z.string().optional(),
  industry: z.array(z.string()).optional(),
  year_level: z.array(z.number()).optional(),
});

export const jobsRouter = createTRPCRouter({
  getAll: baseProcedure.query(async ({ ctx }) => {
    const result = await ctx.supabase.from("JobListing").select();
    return result.data;
  }),
  getOne: baseProcedure.input(String).query(async ({ ctx, input }) => {
    const result = await ctx.supabase
      .from("JobListing")
      .select()
      .limit(1)
      .eq("id", input)
      .single();
    return result.data;
  }),

  // Add createJob mutation
  createJob: protectedProcedure
    .input(createJobSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        const { data, error } = await ctx.supabase
          .from("JobListing")
          .insert([
            {
              header: input.header,
              description: input.description,
              position: input.position,
              location: input.location,
              deadline: input.deadline,
              company: input.company,
              contact_info: input.contact_info,
              search_url: input.search_url,
              industry: input.industry,
              year_level: input.year_level,
              created_at: new Date().toISOString(),
            },
          ])
          .select();

        if (error) {
          console.error("Error creating job listing:", error);
          handleSupabaseError(error);
        }

        return data?.[0] || null;
      } catch (error) {
        console.error("Error creating job listing:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create job listing",
        });
      }
    }),

  // Add updateJob mutation
  updateJob: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        data: createJobSchema.partial(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const { data, error } = await ctx.supabase
          .from("JobListing")
          .update(input.data)
          .eq("id", input.id)
          .select();

        if (error) {
          console.error("Error updating job listing:", error);
          handleSupabaseError(error);
        }

        return data?.[0] || null;
      } catch (error) {
        console.error("Error updating job listing:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update job listing",
        });
      }
    }),

  // Add deleteJob mutation
  deleteJob: adminProcedure
    .input(z.number())
    .mutation(async ({ ctx, input }) => {
      try {
        const { error } = await ctx.supabase
          .from("JobListing")
          .delete()
          .eq("id", input);

        if (error) {
          console.error("Error deleting job listing:", error);
          handleSupabaseError(error);
        }

        return { success: true };
      } catch (error) {
        console.error("Error deleting job listing:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to delete job listing",
        });
      }
    }),
});
