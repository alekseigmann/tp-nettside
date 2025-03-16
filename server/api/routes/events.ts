import { baseProcedure, createTRPCRouter } from "../trpc/init";
import { TRPCError } from "@trpc/server";
import { handleSupabaseError } from "@/server/errorHandlers";

export const eventsRouter = createTRPCRouter({
  getAll: baseProcedure.query(async ({ ctx }) => {
    try {
      const result = await ctx.supabase.from("Event").select(`
          *
        `);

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
  getOne: baseProcedure.input(String).query(async ({ ctx, input }) => {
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
      console.log("Event data:", event);

      let company = null;
      if (event && event.company) {
        console.log("Fetching company with ID:", event.company);

        // Try fetching by ID first
        let companyResult = await ctx.supabase
          .from("Company")
          .select(`*`)
          .eq("id", event.company)
          .single();

        // If that fails, try fetching by org_number
        if (companyResult.error) {
          console.log("Trying to fetch company by org_number instead");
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
          console.log("Company data:", company);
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
});
