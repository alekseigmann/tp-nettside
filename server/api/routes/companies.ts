import {
  baseProcedure,
  createTRPCRouter,
  protectedProcedure,
} from "../trpc/init";
import { TRPCError } from "@trpc/server";
import { handleSupabaseError } from "@/server/errorHandlers";
import { z } from "zod";

// Define the schema for company creation and updates
const companySchema = z.object({
  company_name: z.string().min(1, "Company name is required"),
  org_number: z.number().int().positive("Organization number must be positive"),
  description: z.string().optional().nullable(),
  logo_url: z.string().optional().nullable(),
  key_account: z.boolean().optional().nullable(),
  responsible: z.string().optional().nullable(),
});

// Schema for updating a company with ID
const updateCompanySchema = z.object({
  id: z.number().int().positive(),
  company_name: z.string().min(1, "Company name is required").optional(),
  org_number: z
    .number()
    .int()
    .positive("Organization number must be positive")
    .optional(),
  description: z.string().optional().nullable(),
  logo_url: z.string().optional().nullable(),
  key_account: z.boolean().optional().nullable(),
  responsible: z.string().optional().nullable(),
});

export const companiesRouter = createTRPCRouter({
  // Get all companies
  getAll: baseProcedure.query(async ({ ctx }) => {
    const result = await ctx.supabase.from("Company").select();
    return result.data;
  }),

  // Get companies by IDs (for performance optimization)
  getByIds: baseProcedure
    .input(z.array(z.number()))
    .query(async ({ ctx, input }) => {
      if (input.length === 0) return [];

      const result = await ctx.supabase
        .from("Company")
        .select("*")
        .in("id", input);

      return result.data || [];
    }),

  // Get a single company by ID
  getOne: baseProcedure.input(Number).query(async ({ ctx, input }) => {
    const result = await ctx.supabase
      .from("Company")
      .select()
      .limit(1)
      .eq("org_number", input)
      .single();
    return result.data;
  }),

  // Create a new company (admin only)
  createCompany: protectedProcedure
    .input(companySchema)
    .mutation(async ({ ctx, input }) => {
      try {
        // Check if user is admin
        const { data: roleData, error: roleError } = await ctx.supabase
          .from("user_roles")
          .select("role")
          .eq("id", ctx.user.id)
          .single();

        if (roleError || roleData?.role !== "admin") {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Only admins can create companies",
          });
        }

        // Check if company with same org_number already exists
        const { data: existingCompany, error: checkError } = await ctx.supabase
          .from("Company")
          .select("id")
          .eq("org_number", input.org_number)
          .maybeSingle();

        if (checkError) {
          handleSupabaseError(checkError);
        }

        if (existingCompany) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "A company with this organization number already exists",
          });
        }

        // Create the company
        const { data, error } = await ctx.supabase
          .from("Company")
          .insert(input)
          .select()
          .single();

        if (error) {
          handleSupabaseError(error);
        }

        return data;
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create company",
          cause: error,
        });
      }
    }),

  // Update an existing company (admin only)
  updateCompany: protectedProcedure
    .input(updateCompanySchema)
    .mutation(async ({ ctx, input }) => {
      try {
        // Check if user is admin
        const { data: roleData, error: roleError } = await ctx.supabase
          .from("user_roles")
          .select("role")
          .eq("id", ctx.user.id)
          .single();

        if (roleError || roleData?.role !== "admin") {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Only admins can update companies",
          });
        }

        // Extract the ID and update data
        const { id, ...updateData } = input;

        // Update the company
        const { data, error } = await ctx.supabase
          .from("Company")
          .update(updateData)
          .eq("id", id)
          .select()
          .single();

        if (error) {
          handleSupabaseError(error);
        }

        return data;
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update company",
          cause: error,
        });
      }
    }),

  // Delete a company (admin only)
  deleteCompany: protectedProcedure
    .input(z.number().int().positive())
    .mutation(async ({ ctx, input }) => {
      try {
        // Check if user is admin
        const { data: roleData, error: roleError } = await ctx.supabase
          .from("user_roles")
          .select("role")
          .eq("id", ctx.user.id)
          .single();

        if (roleError || roleData?.role !== "admin") {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Only admins can delete companies",
          });
        }

        // Check if company is referenced by events or job listings
        const { data: events, error: eventsError } = await ctx.supabase
          .from("Event")
          .select("id")
          .eq("company", input)
          .limit(1);

        if (eventsError) {
          handleSupabaseError(eventsError);
        }

        if (events && events.length > 0) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Cannot delete company that is referenced by events",
          });
        }

        const { data: jobs, error: jobsError } = await ctx.supabase
          .from("JobListing")
          .select("id")
          .eq("company", input)
          .limit(1);

        if (jobsError) {
          handleSupabaseError(jobsError);
        }

        if (jobs && jobs.length > 0) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Cannot delete company that is referenced by job listings",
          });
        }

        // Delete the company
        const { error } = await ctx.supabase
          .from("Company")
          .delete()
          .eq("id", input);

        if (error) {
          handleSupabaseError(error);
        }

        return { success: true };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to delete company",
          cause: error,
        });
      }
    }),

  // Search for companies in Brreg by name
  searchBrregCompanies: baseProcedure
    .input(z.object({ name: z.string().min(2) }))
    .query(async ({ input }) => {
      try {
        const response = await fetch(
          `https://data.brreg.no/enhetsregisteret/api/enheter?navn=${encodeURIComponent(
            input.name
          )}&size=10`
        );

        if (!response.ok) {
          throw new Error(
            `Failed to fetch from Brreg API: ${response.statusText}`
          );
        }

        const data = await response.json();
        return data._embedded?.enheter || [];
      } catch (error) {
        console.error("Error searching Brreg companies:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to search companies in Brreg",
          cause: error,
        });
      }
    }),

  // Get company details from Brreg by organization number
  getCompanyByOrgNumber: baseProcedure
    .input(z.string().length(9))
    .query(async ({ input }) => {
      try {
        const response = await fetch(
          `https://data.brreg.no/enhetsregisteret/api/enheter/${input}`
        );

        if (response.status === 404) {
          return null;
        }

        if (!response.ok) {
          throw new Error(
            `Failed to fetch from Brreg API: ${response.statusText}`
          );
        }

        return await response.json();
      } catch (error) {
        console.error("Error fetching company from Brreg:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch company details from Brreg",
          cause: error,
        });
      }
    }),
});
