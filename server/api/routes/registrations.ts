import { handleSupabaseError } from "@/server/errorHandlers";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  baseProcedure,
  createTRPCRouter,
  protectedProcedure,
} from "../trpc/init";

// Schema for creation
const createRegistrationSchema = z.object({
  event: z.number(),
  pool: z.string().optional(),
  status: z.enum(["registered", "waitlist", "cancelled"]).default("registered"),
});

export const registrationsRouter = createTRPCRouter({
  // Hent alle registreringer
  getAll: baseProcedure.query(async ({ ctx }) => {
    const result = await ctx.supabase.from("Registration").select(`
      *,
      Event(*),
      Pool(*),
      Student(*)
    `);

    if (result.error) handleSupabaseError(result.error);
    return result.data;
  }),

  // Hent registreringer for et event
  getByEvent: baseProcedure.input(z.number()).query(async ({ ctx, input }) => {
    const result = await ctx.supabase
      .from("Registration")
      .select(
        `
        *,
        Event(*),
        Pool(*, Group:permission_group(*)),
        Student(*)
      `
      )
      .eq("event", input);

    if (result.error) handleSupabaseError(result.error);
    return result.data;
  }),

  // Hent registreringer for innlogget bruker
  getByUser: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "You must be logged in to view your registrations",
      });
    }

    const result = await ctx.supabase
      .from("Registration")
      .select("*, Event(*), Pool(*), Student(*)")
      .eq("student", ctx.user.id);

    if (result.error) handleSupabaseError(result.error);
    return result.data;
  }),

  // Hent en enkelt registrering
  getOne: baseProcedure.input(z.number()).query(async ({ ctx, input }) => {
    const result = await ctx.supabase
      .from("Registration")
      .select("*, Event(*), Pool(*), Student(*)")
      .eq("id", input)
      .single();

    if (result.error) {
      if (result.error.code === "PGRST116") return null;
      handleSupabaseError(result.error);
    }

    return result.data;
  }),

  // Sjekk om innlogget bruker er registrert på event
  checkUserRegistration: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "You must be logged in to check registration status",
        });
      }

      const result = await ctx.supabase
        .from("Registration")
        .select("*")
        .eq("event", input)
        .eq("student", ctx.user.id)
        .single();

      if (result.error) {
        if (result.error.code === "PGRST116") return null;
        handleSupabaseError(result.error);
      }

      return result.data;
    }),

  // Antall registrerte på et event
  getRegistrationCountByEvent: baseProcedure
    .input(z.number())
    .query(async ({ ctx, input: eventId }) => {
      const { count, error } = await ctx.supabase
        .from("Registration")
        .select("*", { count: "exact", head: true })
        .eq("event", eventId)
        .eq("status", "registered");

      if (error) handleSupabaseError(error);
      return count ?? 0;
    }),

  // Opprett ny registrering
  createRegistration: protectedProcedure
    .input(createRegistrationSchema)
    .mutation(async ({ ctx, input }) => {
      const { supabase, user } = ctx;
      if (!user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "You must be logged in to register for events",
        });
      }

      // sjekk eventets kapasitet
      const { data: eventData, error: eventError } = await supabase
        .from("Event")
        .select("total_capacity")
        .eq("id", input.event)
        .single();

      if (eventError || !eventData) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Event not found",
        });
      }

      const isOpenEvent =
        eventData.total_capacity !== null && eventData.total_capacity > 0;

      let isEligible = false;
      let isWaitlisted = false;
      let selectedPoolId: string | null = input.pool ?? null;

      if (isOpenEvent) {
        // Åpent event
        const { count: registrationCount, error: countError } = await supabase
          .from("Registration")
          .select("*", { count: "exact", head: true })
          .eq("event", input.event)
          .in("status", ["registered", "waitlist"]);

        if (countError) handleSupabaseError(countError);

        if ((registrationCount ?? 0) < eventData.total_capacity!) {
          isEligible = true;
        } else {
          isEligible = true;
          isWaitlisted = true;
        }
      } else {
        // Pool-basert event
        if (!input.pool) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "A pool must be selected for this event.",
          });
        }

        const { data: poolData, error: poolError } = await supabase
          .from("Pool")
          .select("id, capacity, PoolPermission(group_id, year_restriction)")
          .eq("id", input.pool)
          .single();

        if (poolError || !poolData) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Selected pool not found.",
          });
        }

        selectedPoolId = poolData.id;

        const { data: studentProfile, error: studentError } = await supabase
          .from("Student")
          .select("year, memberships:Membership(group)")
          .eq("id", user.id)
          .single();

        if (studentError || !studentProfile) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Could not retrieve student profile.",
          });
        }

        const studentYear = studentProfile.year;
        const studentGroupIds = new Set(
          studentProfile.memberships.map((m) => m.group)
        );

        const hasPermission = poolData.PoolPermission.some((perm) => {
          const yearMatch = perm.year_restriction === studentYear;
          const groupMatch = studentGroupIds.has(perm.group_id);
          return yearMatch && groupMatch;
        });

        if (hasPermission) {
          isEligible = true;

          const { count: poolCount, error: poolCountError } = await supabase
            .from("Registration")
            .select("*", { count: "exact", head: true })
            .eq("pool", poolData.id)
            .in("status", ["registered", "waitlist"]);

          if (poolCountError) handleSupabaseError(poolCountError);

          if (poolData.capacity && (poolCount ?? 0) >= poolData.capacity) {
            isWaitlisted = true;
          }
        }
      }

      if (!isEligible) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You are not eligible to register for this event.",
        });
      }

      const finalStatus = isWaitlisted ? "waitlist" : "registered";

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

      if (error) handleSupabaseError(error);
      return data;
    }),

  // Avmeld registrering
  cancelRegistration: protectedProcedure
    .input(z.number())
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "You must be logged in to cancel registrations",
        });
      }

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

      const poolId = registration.data.pool;

      const { error: deleteError } = await ctx.supabase
        .from("Registration")
        .delete()
        .eq("id", input)
        .eq("student", ctx.user.id);

      if (deleteError) handleSupabaseError(deleteError);

      // evt. promotér fra venteliste …
      return registration.data;
    }),

  // Oppdater presence manuelt via id
  updatePresence: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        presence: z.enum(["present", "absent", "late"]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { data, error } = await ctx.supabase
        .from("Registration")
        .update({ presence: input.presence })
        .eq("id", input.id)
        .select();

      if (error) handleSupabaseError(error);
      return data?.[0] || null;
    }),

  // Marker oppmøte basert på e-post
  markPresenceByEmail: protectedProcedure
    .input(
      z.object({
        eventId: z.number(),
        email: z.string().email(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { eventId, email } = input;

      const { data: student, error: studentError } = await ctx.supabase
        .from("Student")
        .select("id, firstname, surname")
        .eq("email", email)
        .single();

      if (studentError || !student) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Ingen student med denne e-posten",
        });
      }

      const { data: registration, error: registrationError } =
        await ctx.supabase
          .from("Registration")
          .select("id, presence")
          .eq("event", eventId)
          .eq("student", student.id)
          .single();

      if (registrationError || !registration) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Studenten er ikke påmeldt dette arrangementet",
        });
      }

      // Allerede registrert
      if (registration.presence === "present") {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Allerede registrert",
        });
      }

      const { data: updated, error: updateError } = await ctx.supabase
        .from("Registration")
        .update({ presence: "present" })
        .eq("id", registration.id)
        .select()
        .single();

      if (updateError) handleSupabaseError(updateError);

      return {
        success: true,
        student: {
          email,
          firstname: student.firstname,
          surname: student.surname,
        },
        registration: updated,
      };
    }),

  // ✅ Ny: Promote from waitlist
  promoteFromWaitlist: protectedProcedure
    .input(
      z.object({
        registrationId: z.number(),
        targetPoolId: z.string().nullable().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { registrationId, targetPoolId } = input;

      const { data, error } = await ctx.supabase
        .from("Registration")
        .update({
          status: "registered",
          pool: targetPoolId ?? null,
        })
        .eq("id", registrationId)
        .select()
        .single();

      if (error) handleSupabaseError(error);
      return data;
    }),
});
