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
  capacity: z.number().int().positive().optional().nullable(),
  activation_date: z.string().optional().nullable(),
});

const permissionSchema = z.object({
  group_id: z.number(),
  year_restriction: z.number(),
});

export const poolsRouter = createTRPCRouter({
  getAll: baseProcedure.query(async ({ ctx }) => {
    try {
      const result = await ctx.supabase.from("Pool").select(`
        *,
        Event(*),
        PoolPermission(*, Group:group_id(*))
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
          PoolPermission(*, Group:group_id(*))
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
          PoolPermission(*, Group:group_id(*))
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

  /**
   * @deprecated Use `updateForEvent` instead for more robust pool management.
   */
  createPool: protectedProcedure
    .input(createPoolSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        const { data, error } = await ctx.supabase
          .from("Pool")
          .insert([
            {
              name: input.name,
              event: input.event,
              capacity: input.capacity,
              activation_date: input.activation_date,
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

  /**
   * @deprecated Use `updateForEvent` instead for more robust pool management.
   */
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

  /**
   * @deprecated Use `updateForEvent` instead for more robust pool management.
   */
  deletePool: protectedProcedure
    .input(z.string())
    .mutation(async ({ ctx, input }) => {
      try {
        // First delete permissions, then the pool
        await ctx.supabase
          .from("PoolPermission")
          .delete()
          .eq("pool_id", input);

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
   * Updates all pools and their permissions for a given event.
   * This procedure synchronizes the pools and permissions for an event
   * with the provided state, handling creations, updates, and deletions.
   */
  updateForEvent: protectedProcedure
    .input(
      z.object({
        eventId: z.number(),
        pools: z.array(
          z.object({
            id: z.string().optional(), // May be a temporary ID from the frontend
            name: z.string().nullable().optional(),
            capacity: z.number().optional().nullable(),
            activation_date: z.coerce.date().optional().nullable(),
            permissions: z.array(permissionSchema),
          })
        ),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { eventId, pools: desiredPools } = input;
      const { supabase } = ctx;

      // Wrap operations in a try-catch block to handle errors consistently
      try {
        // 1. Fetch existing pools for the event
        const { data: existingPools, error: fetchError } = await supabase
          .from("Pool")
          .select("id")
          .eq("event", eventId);

        if (fetchError) {
          handleSupabaseError(fetchError);
        }

        const existingPoolIds = new Set((existingPools ?? []).map((p) => p.id));
        const desiredPoolIds = new Set(
          desiredPools.map((p) => p.id).filter(Boolean) as string[]
        );

        // 2. Determine which pools to delete
        const poolsToDelete = Array.from(existingPoolIds).filter(
          (id) => !desiredPoolIds.has(id)
        );

        if (poolsToDelete.length > 0) {
          // Manually delete permissions first to be safe, then pools
          const { error: deletePermsError } = await supabase
            .from("PoolPermission")
            .delete()
            .in("pool_id", poolsToDelete);
          if (deletePermsError) handleSupabaseError(deletePermsError);

          const { error: deletePoolsError } = await supabase
            .from("Pool")
            .delete()
            .in("id", poolsToDelete);
          if (deletePoolsError) handleSupabaseError(deletePoolsError);
        }

        // 3. Upsert pools and their permissions
        for (const desiredPool of desiredPools) {
          const { permissions, ...poolData } = desiredPool;
          let poolId = poolData.id;
          const isNewPool = !poolId || !existingPoolIds.has(poolId);

          if (isNewPool) {
            // INSERT new pool
            const { data: newPool, error: createError } = await supabase
              .from("Pool")
              .insert({
                event: eventId,
                name: poolData.name,
                capacity: poolData.capacity,
                activation_date: poolData.activation_date?.toISOString(),
              })
              .select("id")
              .single();

            if (createError) handleSupabaseError(createError);

            if (!newPool) {
              throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: "Failed to create new pool.",
              });
            }
            poolId = newPool.id;
          } else {
            // UPDATE existing pool
            const { error: updateError } = await supabase
              .from("Pool")
              .update({
                name: poolData.name,
                capacity: poolData.capacity,
                activation_date: poolData.activation_date?.toISOString(),
              })
              .eq("id", poolId as string);

            if (updateError) handleSupabaseError(updateError);
          }

          if (!poolId) {
            throw new TRPCError({
              code: "INTERNAL_SERVER_ERROR",
              message: "Failed to obtain a pool ID during upsert.",
            });
          }

          // 4. Synchronize permissions for the upserted pool.
          // Easiest approach: delete all, then re-insert.
          const { error: deletePermsError } = await supabase
            .from("PoolPermission")
            .delete()
            .eq("pool_id", poolId);

          if (deletePermsError) handleSupabaseError(deletePermsError);

          if (permissions.length > 0) {
            const permissionsToInsert = permissions.map((p) => ({
              pool_id: poolId as string,
              group_id: p.group_id,
              year_restriction: p.year_restriction,
            }));
            const { error: insertPermsError } = await supabase
              .from("PoolPermission")
              .insert(permissionsToInsert);

            if (insertPermsError) handleSupabaseError(insertPermsError);
          }
        }

        return { success: true };
      } catch (error) {
        // Handle both TRPCError and other unexpected errors
        if (error instanceof TRPCError) throw error;

        console.error("Error updating pools for event:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "An unexpected error occurred while updating pools.",
        });
      }
    }),
});
