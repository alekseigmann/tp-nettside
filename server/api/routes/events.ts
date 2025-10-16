import { handleSupabaseError } from "@/server/errorHandlers";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  baseProcedure,
  createTRPCRouter,
  protectedProcedure,
} from "../trpc/init";

// Define the schema for event creation and updates
const eventMutationSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional().nullable(),
  start_time: z.string().optional().nullable(),
  end_time: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  restaurant: z.string().optional().nullable(),
  company: z.number().optional().nullable(),
  responsible: z.string().optional().nullable(),
  active: z.boolean().optional(),
  total_capacity: z.number().int().positive().optional().nullable(),
});

export const eventsRouter = createTRPCRouter({
  getAll: baseProcedure.query(async ({ ctx }) => {
    try {
      const isAdmin = ctx.user?.isAdmin;

      const result = isAdmin
        ? await ctx.supabase.from("Event").select(`
        *,
        Student:responsible(*)
      `)
        : await ctx.supabase
            .from("Event")
            .select(
              `
        *,
        Student:responsible(*)
      `
            )
            .eq("active", true);

      if (result.error) {
        handleSupabaseError(result.error);
      }

      return result.data;
    } catch (error) {
      console.error("Error fetching events:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch events",
      });
    }
  }),

  // Paginated version for better performance
  getPaginated: baseProcedure
    .input(
      z.object({
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(50).default(20),
      })
    )
    .query(async ({ ctx, input }) => {
      try {
        const isAdmin = ctx.user?.isAdmin;
        const { page, limit } = input;
        const offset = (page - 1) * limit;

        const query = isAdmin
          ? ctx.supabase.from("Event").select(`
            *,
            Student:responsible(*)
          `)
          : ctx.supabase
              .from("Event")
              .select(
                `
            *,
            Student:responsible(*)
          `
              )
              .eq("active", true);

        const result = await query
          .order("start_time", { ascending: false })
          .range(offset, offset + limit - 1);

        if (result.error) {
          handleSupabaseError(result.error);
        }

        // Get total count for pagination
        const countQuery = isAdmin
          ? ctx.supabase
              .from("Event")
              .select("*", { count: "exact", head: true })
          : ctx.supabase
              .from("Event")
              .select("*", { count: "exact", head: true })
              .eq("active", true);

        const { count } = await countQuery;

        return {
          events: result.data || [],
          totalCount: count || 0,
          totalPages: Math.ceil((count || 0) / limit),
          currentPage: page,
        };
      } catch (error) {
        console.error("Error fetching paginated events:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch paginated events",
        });
      }
    }),

  getOne: baseProcedure.input(z.number()).query(async ({ ctx, input }) => {
    try {
      const eventResult = await ctx.supabase
        .from("Event")
        .select(
          `
          *,
          pools:Pool(*, PoolPermission(*, Group(*)))
        `
        )
        .eq("id", input)
        .single();

      if (eventResult.error) {
        if (eventResult.error.code === "PGRST116") {
          return null;
        }
        handleSupabaseError(eventResult.error);
      }

      const event = eventResult.data;
      if (!event) return null;

      let company = null;
      if (event.company) {
        const companyResult = await ctx.supabase
          .from("Company")
          .select(`*`)
          .eq("id", event.company)
          .single();
        if (!companyResult.error) {
          company = companyResult.data;
        }
      }

      let responsible = null;
      if (event.responsible) {
        const responsibleResult = await ctx.supabase
          .from("Student")
          .select(`*`)
          .eq("id", event.responsible)
          .single();

        if (!responsibleResult.error) {
          responsible = responsibleResult.data;
        }
      }

      return {
        ...event,
        Company: company,
        Student: responsible,
      };
    } catch (error) {
      console.error("Error fetching event:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch event details",
      });
    }
  }),
  // Get events with their pools and permission groups
  getEventsWithPools: baseProcedure.query(async ({ ctx }) => {
    try {
      // Lightweight mapping: only ids needed for filtrering (studieprogram/år)
      const result = await ctx.supabase.from("Pool").select(
        `
          id,
          event,
          permission_group,
          PoolPermission(
            year_restriction,
            group_id:permission_group
          )
        `
      );

      if (result.error) {
        handleSupabaseError(result.error);
      }

      return result.data;
    } catch (error) {
      console.error("Error fetching event pools:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch event pools",
      });
    }
  }),

  // Add createEvent mutation
  createEvent: protectedProcedure
    .input(eventMutationSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        const { data, error } = await ctx.supabase
          .from("Event")
          .insert([
            {
              title: input.title,
              description: input.description,
              start_time: input.start_time,
              end_time: input.end_time,
              location: input.location,
              restaurant: input.restaurant,
              company: input.company,
              responsible: input.responsible,
              active: input.active ?? false,
              total_capacity: input.total_capacity,
              "date-posted": new Date().toISOString(),
            },
          ])
          .select()
          .single();

        if (error) {
          console.error("Error creating event:", error);
          handleSupabaseError(error);
        }

        return data;
      } catch (error) {
        console.error("Error creating event:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create event",
        });
      }
    }),

  // Add updateEvent mutation
  updateEvent: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        data: eventMutationSchema.partial(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const { data, error } = await ctx.supabase
          .from("Event")
          .update(input.data)
          .eq("id", input.id)
          .select()
          .single();

        if (error) {
          console.error("Error updating event:", error);
          handleSupabaseError(error);
        }

        return data;
      } catch (error) {
        console.error("Error updating event:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update event",
        });
      }
    }),

  // Add deleteEvent mutation
  deleteEvent: protectedProcedure
    .input(z.number())
    .mutation(async ({ ctx, input }) => {
      try {
        const { error } = await ctx.supabase
          .from("Event")
          .delete()
          .eq("id", input);

        if (error) {
          console.error("Error deleting event:", error);
          handleSupabaseError(error);
        }

        return { success: true };
      } catch (error) {
        console.error("Error deleting event:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to delete event",
        });
      }
    }),
});
