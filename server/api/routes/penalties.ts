import { z } from "zod";
import {
  baseProcedure,
  createTRPCRouter,
  protectedProcedure,
} from "../trpc/init";
import { TRPCError } from "@trpc/server";
import { handleSupabaseError } from "@/server/errorHandlers";

// Define the schema for Penalty
const penaltySchema = z.object({
  user: z.string().uuid(),
  source_event: z.number(),
  reason: z.string().nullable(),
  weight: z.number().int().positive().default(1).nullable(),
});

const penaltyEventSchema = z
  .object({
    id: z.number().optional(),
    title: z.string().nullable().optional(),
    start_time: z.string().nullable().optional(),
  })
  .nullable()
  .optional();

const penaltyStudentSchema = z
  .object({
    id: z.string().uuid(),
    firstname: z.string().nullable().optional(),
    surname: z.string().nullable().optional(),
    email: z.string().nullable().optional(),
    year: z.number().nullable().optional(),
  })
  .nullable()
  .optional();

const penaltyWithRelationsSchema = penaltySchema.extend({
  Event: penaltyEventSchema,
  Student: penaltyStudentSchema,
});

export type PenaltyWithRelations = z.infer<typeof penaltyWithRelationsSchema>;

// Schema for creating a new penalty
const createPenaltySchema = z.object({
  user: z.string().uuid(),
  source_event: z.number(),
  reason: z.string().nullable(),
  weight: z.number().int().positive().default(1),
});

// Schema for updating an existing penalty
const updatePenaltySchema = z.object({
  user: z.string().uuid(),
  source_event: z.number(),
  reason: z.string().nullable().optional(),
  weight: z.number().int().positive().optional(),
});

export const penaltiesRouter = createTRPCRouter({
  // Get all penalties across users (admin only)
  getAllPenalties: protectedProcedure.query(async ({ ctx }) => {
    try {
      // Check for admin role
      const { data: currentUserRole, error: roleError } = await ctx.supabase
        .from("user_roles")
        .select("role")
        .eq("id", ctx.user.id)
        .single();

      if (roleError || currentUserRole?.role !== "admin") {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Only admins can view all penalties",
        });
      }

      const { data, error } = await ctx.supabase
        .from("Penalty")
        .select(
          `
          user,
          source_event,
          reason,
          weight,
          Event:source_event (
            id,
            title,
            start_time
          ),
          Student:user (
            id,
            firstname,
            surname,
            email,
            year
          )
        `
        )
        .order("user", { ascending: true })
        .order("source_event", { ascending: false });

      if (error) {
        handleSupabaseError(error);
      }

      const normalized = (data || []).map((penalty) => ({
        ...penalty,
        Event: Array.isArray(penalty.Event)
          ? penalty.Event[0] ?? null
          : penalty.Event ?? null,
        Student: Array.isArray(penalty.Student)
          ? penalty.Student[0] ?? null
          : penalty.Student ?? null,
      }));

      return penaltyWithRelationsSchema.array().parse(normalized);
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error;
      }
      console.error("Error fetching all penalties:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch penalties",
        cause: error,
      });
    }
  }),

  // Get all penalties for a user
  getUserPenalties: protectedProcedure
    .input(z.string().uuid())
    .query(async ({ ctx, input }) => {
      try {
        // Check for admin role
        const { data: currentUserRole, error: roleError } = await ctx.supabase
          .from("user_roles")
          .select("role")
          .eq("id", ctx.user.id)
          .single();

        if (roleError || currentUserRole?.role !== "admin") {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Only admins can access user penalties",
          });
        }

        const { data, error } = await ctx.supabase
          .from("Penalty")
          .select(
            `
            *,
            Event:source_event (
              id,
              title,
              start_time
            )
          `
          )
          .eq("user", input)
          .order("source_event", { ascending: false });

        if (error) {
          handleSupabaseError(error);
        }

        return data || [];
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        console.error("Error fetching user penalties:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch user penalties",
          cause: error,
        });
      }
    }),

  // Add a new penalty
  addPenalty: protectedProcedure
    .input(createPenaltySchema)
    .mutation(async ({ ctx, input }) => {
      try {
        // Check for admin role
        const { data: currentUserRole, error: roleError } = await ctx.supabase
          .from("user_roles")
          .select("role")
          .eq("id", ctx.user.id)
          .single();

        if (roleError || currentUserRole?.role !== "admin") {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Only admins can add penalties",
          });
        }

        const { data, error } = await ctx.supabase
          .from("Penalty")
          .insert(input)
          .select();

        if (error) {
          handleSupabaseError(error);
        }

        return data?.[0] || null;
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        console.error("Error adding penalty:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to add penalty",
          cause: error,
        });
      }
    }),

  // Update an existing penalty
  updatePenalty: protectedProcedure
    .input(updatePenaltySchema)
    .mutation(async ({ ctx, input }) => {
      try {
        // Check for admin role
        const { data: currentUserRole, error: roleError } = await ctx.supabase
          .from("user_roles")
          .select("role")
          .eq("id", ctx.user.id)
          .single();

        if (roleError || currentUserRole?.role !== "admin") {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Only admins can update penalties",
          });
        }

        const updateData = {
          reason: input.reason,
          weight: input.weight,
        };

        const { data, error } = await ctx.supabase
          .from("Penalty")
          .update(updateData)
          .eq("user", input.user)
          .eq("source_event", input.source_event)
          .select();

        if (error) {
          handleSupabaseError(error);
        }

        return data?.[0] || null;
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        console.error("Error updating penalty:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update penalty",
          cause: error,
        });
      }
    }),

  // Delete a penalty
  deletePenalty: protectedProcedure
    .input(
      z.object({
        user: z.string().uuid(),
        source_event: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Check for admin role
        const { data: currentUserRole, error: roleError } = await ctx.supabase
          .from("user_roles")
          .select("role")
          .eq("id", ctx.user.id)
          .single();

        if (roleError || currentUserRole?.role !== "admin") {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Only admins can delete penalties",
          });
        }

        const { error } = await ctx.supabase
          .from("Penalty")
          .delete()
          .eq("user", input.user)
          .eq("source_event", input.source_event);

        if (error) {
          handleSupabaseError(error);
        }

        return { success: true };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        console.error("Error deleting penalty:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to delete penalty",
          cause: error,
        });
      }
    }),

  // Bulk add penalties for multiple users at once
  bulkAddPenalties: protectedProcedure
    .input(
      z.object({
        users: z.array(z.string().uuid()),
        source_event: z.number(),
        reason: z.string().nullable().default("Ikke møtt opp"),
        weight: z.number().int().positive().default(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Check for admin role
        const { data: currentUserRole, error: roleError } = await ctx.supabase
          .from("user_roles")
          .select("role")
          .eq("id", ctx.user.id)
          .single();

        if (roleError || currentUserRole?.role !== "admin") {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Only admins can add penalties",
          });
        }

        const { error } = await ctx.supabase.from("Penalty").insert(
          input.users.map((user) => ({
            user,
            source_event: input.source_event,
            reason: input.reason,
            weight: input.weight,
          }))
        );

        if (error) {
          handleSupabaseError(error);
        }

        return { success: true, count: input.users.length };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        console.error("Error adding penalties:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to add penalties",
          cause: error,
        });
      }
    }),

  // Get available events for penalty assignment (admin only)
  getEvents: protectedProcedure.query(async ({ ctx }) => {
    try {
      // Check for admin role
      const { data: currentUserRole, error: roleError } = await ctx.supabase
        .from("user_roles")
        .select("role")
        .eq("id", ctx.user.id)
        .single();

      if (roleError || currentUserRole?.role !== "admin") {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Only admins can view events for penalty assignment",
        });
      }

      const { data, error } = await ctx.supabase
        .from("Event")
        .select("id, title, start_time")
        .order("start_time", { ascending: false });

      if (error) {
        handleSupabaseError(error);
      }

      return data || [];
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error;
      }
      console.error("Error fetching events for penalties:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch events",
        cause: error,
      });
    }
  }),
});
