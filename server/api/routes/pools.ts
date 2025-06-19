import {
  baseProcedure,
  createTRPCRouter,
  protectedProcedure,
} from "../trpc/init";
import { TRPCError } from "@trpc/server";
import { handleSupabaseError } from "@/server/errorHandlers";
import { z } from "zod";

// Define the schema for pool creation
const createPoolSchema = z.object({
  name: z.string().min(1, "Name is required"),
  event: z.number(),
  capacity: z.number().int().positive().optional(),
  activation_date: z.string().optional(),
  permission_group: z.number().optional(),
  year_restriction: z.number().int().min(1).max(5).optional(),
});

export const poolsRouter = createTRPCRouter({
  getAll: baseProcedure.query(async ({ ctx }) => {
    try {
      const result = await ctx.supabase.from("Pool").select(`
        *,
        Event(*),
        Group:permission_group(*)
      `);

      if (result.error) {
        handleSupabaseError(result.error);
      }

      return result.data;
    } catch (error) {
      console.error("Error fetching pools:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch pools",
      });
    }
  }),

  getByEvent: baseProcedure.input(z.number()).query(async ({ ctx, input }) => {
    try {
      const result = await ctx.supabase
        .from("Pool")
        .select(
          `
          *,
          Event(*),
          Group:permission_group(*)
        `
        )
        .eq("event", input);

      if (result.error) {
        handleSupabaseError(result.error);
      }

      return result.data;
    } catch (error) {
      console.error("Error fetching pools for event:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch pools for event",
      });
    }
  }),

  getOne: baseProcedure.input(z.string()).query(async ({ ctx, input }) => {
    try {
      const result = await ctx.supabase
        .from("Pool")
        .select(
          `
          *,
          Event(*),
          Group:permission_group(*)
        `
        )
        .eq("id", input)
        .single();

      if (result.error) {
        if (result.error.code === "PGRST116") {
          return null;
        }
        handleSupabaseError(result.error);
      }

      return result.data;
    } catch (error) {
      console.error("Error fetching pool:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch pool details",
      });
    }
  }),

  createPool: protectedProcedure
    .input(createPoolSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        // No need to manually generate an ID - Supabase will generate a UUID automatically
        // when we don't provide an id field

        const { data, error } = await ctx.supabase
          .from("Pool")
          .insert([
            {
              // Remove the id field to let Supabase generate a UUID
              name: input.name,
              event: input.event,
              capacity: input.capacity,
              activation_date: input.activation_date,
              permission_group: input.permission_group,
              year_restriction: input.year_restriction,
            },
          ])
          .select();

        if (error) {
          console.error("Error creating pool:", error);
          handleSupabaseError(error);
        }

        return data?.[0] || null;
      } catch (error) {
        console.error("Error creating pool:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create pool",
        });
      }
    }),

  updatePool: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        data: createPoolSchema.partial(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const { data, error } = await ctx.supabase
          .from("Pool")
          .update(input.data)
          .eq("id", input.id)
          .select();

        if (error) {
          console.error("Error updating pool:", error);
          handleSupabaseError(error);
        }

        return data?.[0] || null;
      } catch (error) {
        console.error("Error updating pool:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update pool",
        });
      }
    }),

  deletePool: protectedProcedure
    .input(z.string())
    .mutation(async ({ ctx, input }) => {
      try {
        const { error } = await ctx.supabase
          .from("Pool")
          .delete()
          .eq("id", input);

        if (error) {
          console.error("Error deleting pool:", error);
          handleSupabaseError(error);
        }

        return { success: true };
      } catch (error) {
        console.error("Error deleting pool:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to delete pool",
        });
      }
    }),

  /**
   * Updates all pools for a given event based on a provided list of pools.
   * This procedure will create, update, or delete pools to match the provided state.
   */
  updateForEvent: protectedProcedure
    .input(
      z.object({
        eventId: z.number(),
        pools: z.array(
          z.object({
            id: z.string().optional(),
            name: z.string(),
            capacity: z.number().optional().nullable(),
            activation_date: z.date().optional().nullable(),
            permission_group: z.number().optional().nullable(),
            year_restriction: z.number().optional().nullable(),
          })
        ),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { eventId, pools: desiredPools } = input;

      // 1. Get the original pools from the database
      const { data: originalPools, error: fetchError } = await ctx.supabase
        .from("Pool")
        .select("id")
        .eq("event", eventId);

      if (fetchError) {
        handleSupabaseError(fetchError);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Could not fetch original pools.",
        });
      }

      const originalPoolIds = new Set(originalPools.map((p) => p.id));
      const desiredPoolIds = new Set(
        desiredPools.map((p) => p.id).filter(Boolean) as string[]
      );

      // 2. Determine which pools to create, update, and delete
      const poolsToCreate = desiredPools
        .filter((p) => !p.id)
        .map((p) => ({ ...p, event: eventId }));

      const poolsToUpdate = desiredPools.filter(
        (p) => p.id && originalPoolIds.has(p.id)
      );

      const poolsToDelete = originalPools
        .filter((p) => !desiredPoolIds.has(p.id))
        .map((p) => p.id);

      try {
        // 3. Execute database operations
        const operations = [];

        // Create new pools
        if (poolsToCreate.length > 0) {
          const newPoolsData = poolsToCreate.map((p) => {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { id, ...data } = p;
            return {
              ...data,
              // Capacity must be positive, so null or 0 are not valid.
              // Setting it to undefined omits it from the insert, letting the DB use a default.
              capacity: data.capacity ? data.capacity : undefined,
            };
          });
          operations.push(ctx.supabase.from("Pool").insert(newPoolsData));
        }

        // Update existing pools
        for (const pool of poolsToUpdate) {
          const { id, ...updateData } = pool;
          operations.push(
            ctx.supabase
              .from("Pool")
              .update({
                ...updateData,
                // Capacity must be positive, so null or 0 are not valid.
                // Setting it to undefined omits it from the update.
                capacity: updateData.capacity ? updateData.capacity : undefined,
              })
              .eq("id", id!)
          );
        }

        // Delete old pools
        if (poolsToDelete.length > 0) {
          operations.push(
            ctx.supabase.from("Pool").delete().in("id", poolsToDelete)
          );
        }

        const results = await Promise.all(operations);

        // Check for errors in any of the operations
        for (const result of results) {
          if (result.error) {
            handleSupabaseError(result.error);
            throw new TRPCError({
              code: "INTERNAL_SERVER_ERROR",
              message: "An error occurred while updating pools.",
            });
          }
        }

        return { success: true };
      } catch (error) {
        console.error("Error updating pools for event:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update pools for event",
        });
      }
    }),
});
