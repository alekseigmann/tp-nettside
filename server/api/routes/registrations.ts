import { handleSupabaseError } from "@/server/errorHandlers";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  baseProcedure,
  createTRPCRouter,
  protectedProcedure,
} from "../trpc/init";

// Define the schema for registration creation
const createRegistrationSchema = z.object({
  event: z.number(),
  pool: z.string().optional(),
  status: z.enum(["registered", "waitlist", "cancelled"]).default("registered"),
});

export const registrationsRouter = createTRPCRouter({
  getAll: baseProcedure.query(async ({ ctx }) => {
    try {
      const result = await ctx.supabase.from("Registration").select(`
        *,
        Event(*),
        Pool(*),
        Student(*)
      `);

      if (result.error) {
        handleSupabaseError(result.error);
      }

      return result.data;
    } catch (error) {
      console.error("Error fetching registrations:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch registrations",
      });
    }
  }),

  getByEvent: baseProcedure.input(z.number()).query(async ({ ctx, input }) => {
    try {
      const result = await ctx.supabase
        .from("Registration")
        .select(
          `
          *,
          Event(*),
          Pool(
            *,
            Group:permission_group(*)
          ),
          Student(*)
        `
        )
        .eq("event", input);

      if (result.error) {
        handleSupabaseError(result.error);
      }

      return result.data;
    } catch (error) {
      console.error("Error fetching registrations for event:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch registrations for event",
      });
    }
  }),

  getByUser: protectedProcedure.query(async ({ ctx }) => {
    try {
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "You must be logged in to view your registrations",
        });
      }

      const result = await ctx.supabase
        .from("Registration")
        .select(
          `
          *,
          Event(*),
          Pool(*),
          Student(*)
        `
        )
        .eq("student", ctx.user.id);

      if (result.error) {
        handleSupabaseError(result.error);
      }

      return result.data;
    } catch (error) {
      console.error("Error fetching user registrations:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch user registrations",
      });
    }
  }),

  getOne: baseProcedure.input(z.number()).query(async ({ ctx, input }) => {
    try {
      const result = await ctx.supabase
        .from("Registration")
        .select(
          `
          *,
          Event(*),
          Pool(*),
          Student(*)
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
      console.error("Error fetching registration:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch registration details",
      });
    }
  }),

  checkUserRegistration: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      try {
        if (!ctx.user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "You must be logged in to check registration status",
          });
        }

        const result = await ctx.supabase
          .from("Registration")
          .select(`*`)
          .eq("event", input)
          .eq("student", ctx.user.id)
          .single();

        if (result.error) {
          if (result.error.code === "PGRST116") {
            return null;
          }
          handleSupabaseError(result.error);
        }

        return result.data;
      } catch (error) {
        console.error("Error checking user registration:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to check registration status",
        });
      }
    }),

  getRegistrationCountByEvent: baseProcedure
    .input(z.number())
    .query(async ({ ctx, input: eventId }) => {
      try {
        const { count, error } = await ctx.supabase
          .from("Registration")
          .select("*", { count: "exact", head: true })
          .eq("event", eventId)
          .eq("status", "registered");

        if (error) {
          handleSupabaseError(error);
        }

        return count ?? 0;
      } catch (error) {
        console.error("Error fetching registration count:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch registration count.",
        });
      }
    }),

  createRegistration: protectedProcedure
    .input(createRegistrationSchema)
    .mutation(async ({ ctx, input }) => {
      const { supabase, user } = ctx;

      try {
        if (!user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "You must be logged in to register for events",
          });
        }

        // 1. Fetch the event to determine registration mode (open vs. pool-based)
        const { data: eventData, error: eventError } = await supabase
          .from("Event")
          .select("total_capacity")
          .eq("id", input.event)
          .single();

        if (eventError || !eventData) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Event not found.",
          });
        }

        const isOpenEvent =
          eventData.total_capacity !== null && eventData.total_capacity > 0;
        let isEligible = false;
        let isWaitlisted = false;
        let selectedPoolId: string | null = input.pool ?? null;

        // Admins can bypass eligibility checks
        if (ctx.user.isAdmin) {
          isEligible = true;
        } else if (isOpenEvent) {
          // 2a. Handle "Open for All" events
          const { count: registrationCount, error: countError } =
            await supabase
              .from("Registration")
              .select("*", { count: "exact", head: true })
              .eq("event", input.event)
              .in("status", ["registered", "waitlist"]);

          if (countError) {
            handleSupabaseError(countError);
          }

          if ((registrationCount ?? 0) < eventData.total_capacity!) {
            isEligible = true;
          } else {
            isEligible = true; // Still eligible, but will be waitlisted
            isWaitlisted = true;
          }
        } else {
          // 2b. Handle Pool-Based events
          if (!input.pool) {
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: "A registration pool must be selected for this event.",
            });
          }

          // Fetch pool details with its permissions
          const { data: poolData, error: poolError } = await supabase
            .from("Pool")
            .select("id, capacity, PoolPermission(group_id, year_restriction)")
            .eq("id", input.pool)
            .single();

          if (poolError || !poolData) {
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: "The selected registration pool could not be found.",
            });
          }

          selectedPoolId = poolData.id;

          // Fetch student's year and memberships for validation
          const { data: studentProfile, error: studentError } = await supabase
            .from("Student")
            .select("year, memberships:Membership(group)")
            .eq("id", user.id)
            .single();

          if (studentError || !studentProfile) {
            throw new TRPCError({
              code: "INTERNAL_SERVER_ERROR",
              message: "Could not retrieve your student profile.",
            });
          }

          const studentYear = studentProfile.year;
          const studentGroupIds = new Set(
            studentProfile.memberships.map((m) => m.group)
          );

          // Check if user meets ANY of the pool's permission criteria
          const hasPermission = poolData.PoolPermission.some((perm) => {
            const yearMatch = perm.year_restriction === studentYear;
            const groupMatch = studentGroupIds.has(perm.group_id);
            return yearMatch && groupMatch;
          });

          if (hasPermission) {
            isEligible = true;
            // Check capacity for the specific pool
            const { count: poolRegistrationCount, error: poolCountError } =
              await supabase
                .from("Registration")
                .select("*", { count: "exact", head: true })
                .eq("pool", poolData.id)
                .in("status", ["registered", "waitlist"]);

            if (poolCountError) handleSupabaseError(poolCountError);

            if (
              poolData.capacity &&
              (poolRegistrationCount ?? 0) >= poolData.capacity
            ) {
              isWaitlisted = true;
            }
          }
        }

        // 3. Final eligibility check and registration insertion
        if (!isEligible) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message:
              "You are not eligible to register for this event based on your study program and year.",
          });
        }

        // Determine final status
        const finalStatus = isWaitlisted ? "waitlist" : "registered";

        // Create the registration
        const { data, error } = await supabase
          .from("Registration")
          .insert([
            {
              event: input.event,
              student: user.id,
              pool: selectedPoolId,
              status: finalStatus,
            },
          ])
          .select()
          .single();

        if (error) {
          handleSupabaseError(error);
        }

        return data;
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        console.error("Error creating registration:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create registration",
        });
      }
    }),

  cancelRegistration: protectedProcedure
    .input(z.number())
    .mutation(async ({ ctx, input }) => {
      try {
        if (!ctx.user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "You must be logged in to cancel registrations",
          });
        }

        // Check if registration exists and belongs to user
        const registration = await ctx.supabase
          .from("Registration")
          .select("*")
          .eq("id", input)
          .eq("student", ctx.user.id)
          .single();

        if (registration.error) {
          if (registration.error.code === "PGRST116") {
            throw new TRPCError({
              code: "NOT_FOUND",
              message: "Registration not found",
            });
          }
          handleSupabaseError(registration.error);
        }

        // Store pool information before deleting
        const poolId = registration.data.pool;

        // DELETE the registration instead of updating it
        const { error: deleteError } = await ctx.supabase
          .from("Registration")
          .delete()
          .eq("id", input)
          .eq("student", ctx.user.id);

        if (deleteError) {
          console.error("Error deleting registration:", deleteError);
          handleSupabaseError(deleteError);
        }

        // If a waitlisted user exists, promote them
        if (poolId) {
          const waitlist = await ctx.supabase
            .from("Registration")
            .select("*")
            .eq("pool", poolId)
            .eq("status", "waitlist")
            .order("registration_date", { ascending: true })
            .limit(1);

          if (waitlist.data && waitlist.data.length > 0) {
            const promotionResult = await ctx.supabase
              .from("Registration")
              .update({ status: "registered" })
              .eq("id", waitlist.data[0].id)
              .select();

            if (promotionResult.error) {
              console.error(
                "Error promoting waitlisted user:",
                promotionResult.error
              );
              // Don't throw here, as the main operation succeeded
            }
          }
        }

        // Return the original registration data for reference
        return registration.data;
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        console.error("Error cancelling registration:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to cancel registration",
        });
      }
    }),

  updatePresence: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        presence: z.enum(["present", "absent", "late"]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const { data, error } = await ctx.supabase
          .from("Registration")
          .update({ presence: input.presence })
          .eq("id", input.id)
          .select();

        if (error) {
          console.error("Error updating presence:", error);
          handleSupabaseError(error);
        }

        return data?.[0] || null;
      } catch (error) {
        console.error("Error updating presence:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update presence",
        });
      }
    }),

  promoteFromWaitlist: protectedProcedure
    .input(
      z.object({
        registrationId: z.number(),
        targetPoolId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        if (!ctx.user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "You must be logged in to promote participants",
          });
        }

        // Get the registration
        const registration = await ctx.supabase
          .from("Registration")
          .select("*")
          .eq("id", input.registrationId)
          .single();

        if (registration.error) {
          handleSupabaseError(registration.error);
        }

        if (!registration.data) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Registration not found",
          });
        }

        // Get the target pool
        const targetPool = await ctx.supabase
          .from("Pool")
          .select("*")
          .eq("id", input.targetPoolId)
          .single();

        if (targetPool.error) {
          handleSupabaseError(targetPool.error);
        }

        if (!targetPool.data) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Target pool not found",
          });
        }

        // Check if pool has capacity
        if (targetPool.data.capacity) {
          const registrations = await ctx.supabase
            .from("Registration")
            .select("*", { count: "exact" })
            .eq("pool", input.targetPoolId)
            .eq("status", "registered");

          if (registrations.error) {
            handleSupabaseError(registrations.error);
          }

          if (
            registrations.count !== null &&
            registrations.count >= targetPool.data.capacity
          ) {
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: "Target pool is full",
            });
          }
        }

        // Update the registration
        const { data, error } = await ctx.supabase
          .from("Registration")
          .update({
            pool: input.targetPoolId,
            status: "registered",
          })
          .eq("id", input.registrationId)
          .select();

        if (error) {
          handleSupabaseError(error);
        }

        return data?.[0] || null;
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        console.error("Error promoting from waitlist:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to promote from waitlist",
        });
      }
    }),

  promoteWaitlistedUser: protectedProcedure
    .input(
      z.object({
        registrationId: z.number(),
        targetPoolId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        if (!ctx.user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "You must be logged in to promote participants",
          });
        }

        // Get the registration
        const registration = await ctx.supabase
          .from("Registration")
          .select("*")
          .eq("id", input.registrationId)
          .single();

        if (registration.error) {
          handleSupabaseError(registration.error);
        }

        if (!registration.data) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Registration not found",
          });
        }

        // Get the target pool
        const targetPool = await ctx.supabase
          .from("Pool")
          .select("*")
          .eq("id", input.targetPoolId)
          .single();

        if (targetPool.error) {
          handleSupabaseError(targetPool.error);
        }

        if (!targetPool.data) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Target pool not found",
          });
        }

        // Check if pool has capacity
        if (targetPool.data.capacity) {
          const registrations = await ctx.supabase
            .from("Registration")
            .select("*", { count: "exact" })
            .eq("pool", input.targetPoolId)
            .eq("status", "registered");

          if (registrations.error) {
            handleSupabaseError(registrations.error);
          }

          if (
            registrations.count !== null &&
            registrations.count >= targetPool.data.capacity
          ) {
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: "Target pool is full",
            });
          }
        }

        // Update the registration
        const { data, error } = await ctx.supabase
          .from("Registration")
          .update({
            pool: input.targetPoolId,
            status: "registered",
          })
          .eq("id", input.registrationId)
          .select();

        if (error) {
          handleSupabaseError(error);
        }

        return data?.[0] || null;
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        console.error("Error promoting from waitlist:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to promote from waitlist",
        });
      }
    }),
});
