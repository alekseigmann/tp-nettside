import { handleSupabaseError } from "@/server/errorHandlers";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  baseProcedure,
  createTRPCRouter,
  protectedProcedure,
} from "../trpc/init";

// Define the schema for event creation
const createEventSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  start_time: z.string().optional(),
  end_time: z.string().optional(),
  location: z.string().optional(),
  restaurant: z.string().optional(),
  company: z.number().optional(),
  responsible: z.string().optional(),
  active: z.boolean().optional(),
});

export const eventsRouter = createTRPCRouter({
  getAll: baseProcedure.query(async ({ ctx }) => {
    try {
      const isAdmin = ctx.user?.isAdmin;

      const result = isAdmin
        ? await ctx.supabase.from("Event").select(`*`)
        : await ctx.supabase.from("Event").select(`*`).eq("active", true);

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
  getOne: baseProcedure.input(z.number()).query(async ({ ctx, input }) => {
    try {
      const eventResult = await ctx.supabase
        .from("Event")
        .select(`*`)
        .eq("id", input)
        .single();

      if (eventResult.error) {
        if (eventResult.error.code === "PGRST116") {
          return null;
        }
        handleSupabaseError(eventResult.error);
      }

      const event = eventResult.data;

      let company = null;
      if (event && event.company) {
        // Try fetching by ID first
        let companyResult = await ctx.supabase
          .from("Company")
          .select(`*`)
          .eq("id", event.company)
          .single();

        // If that fails, try fetching by org_number
        if (companyResult.error) {
          companyResult = await ctx.supabase
            .from("Company")
            .select(`*`)
            .eq("org_number", event.company)
            .single();
        }

        if (companyResult.error) {
          console.error("Error fetching company:", companyResult.error);
        } else {
          company = companyResult.data;
        }
      }

      let responsible = null;
      if (event && event.responsible) {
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
      const result = await ctx.supabase.from("Pool").select(`
          id,
          event,
          permission_group,
          Event(*),
          Group:permission_group(*)
        `);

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
    .input(createEventSchema)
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
              "date-posted": new Date().toISOString(),
            },
          ])
          .select();

        if (error) {
          console.error("Error creating event:", error);
          handleSupabaseError(error);
        }

        return data?.[0] || null;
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
        data: createEventSchema.partial(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const { data, error } = await ctx.supabase
          .from("Event")
          .update(input.data)
          .eq("id", input.id)
          .select();

        if (error) {
          console.error("Error updating event:", error);
          handleSupabaseError(error);
        }

        return data?.[0] || null;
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
