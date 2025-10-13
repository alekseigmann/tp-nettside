import { handleSupabaseError } from "@/server/errorHandlers";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  baseProcedure,
  createTRPCRouter,
  protectedProcedure,
} from "../trpc/init";
import { Resend } from "resend";
const resend = new Resend(process.env.RESEND_API_KEY!);

// URL for the Slack webhook, mabe move to .env
const SLACK_WEBHOOK_URL =
  "https://hooks.slack.com/services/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";

const supportCaseSchema = z.object({
  inquiry: z.string().nullable(),
  last_response: z.string().nullable(),
  resolved: z.boolean().nullable(),
  student: z.string().nullable(),
  type: z.string().nullable(),
  update: z.boolean().nullable(),
});

export const supportcaseRouter = createTRPCRouter({
  submitInquiry: baseProcedure
    .input(supportCaseSchema)
    .mutation(async ({ input }) => {
      const { type, inquiry, student } = input;

      try {
        const slackMessage = {
          text: `*Nytt support-skjema levert inn av:* ${student}\n*Saken gjelder:* ${type}\n*Studentens kommentar:* ${inquiry}\n\n*Behandle saken:* https://teknologiporten.no/intern/support_case/`,
        };

        await fetch(SLACK_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(slackMessage),
        });

        return { success: true };
      } catch (error) {
        console.error("Error sending Slack message:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Kunne ikke sende henvendelsen. Prøv igjen senere.",
        });
      }
    }),

  // Fetches all support cases
  getAll: baseProcedure.query(async ({ ctx }) => {
    try {
      const result = await ctx.supabase
        .from("SupportCase")
        .select("*, Student:student(*)");
      if (result.error) handleSupabaseError(result.error);
      return result.data;
    } catch (error) {
      console.error("Error fetching support cases:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch support cases",
      });
    }
  }),

  //Fetches a single support case by ID, including related messages
  getOne: baseProcedure.input(z.number()).query(async ({ ctx, input }) => {
    try {
      const result = await ctx.supabase
        .from("SupportCase")
        .select("*, SupportMessage(*)")
        .eq("id", input)
        .single();
      if (result.error) handleSupabaseError(result.error);
      return result.data;
    } catch (error) {
      console.error("Error fetching support case:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch support case",
      });
    }
  }),

  // Fetches a single support case by ID, including the related student information
  getWithStudent: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const { data, error } = await ctx.supabase
        .from("SupportCase")
        .select("*, student:student(*)") // henter alle kolonner fra SupportCase + relasjonen
        .eq("id", input)
        .single();

      if (error) {
        console.error("Feil ved henting av supportcase med student:", error);
        throw new Error("Klarte ikke hente supportcase med student");
      }

      return data;
    }),

  // Creates a new support case and sends a notification to Slack
  create: protectedProcedure
    .input(supportCaseSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        const { data, error } = await ctx.supabase
          .from("SupportCase")
          .insert([input])
          .select();

        const slackMessage = {
          text: `*Nytt support-skjema levert inn av:* ${input.student}\n*Saken gjelder:* ${input.type}\n*Studentens kommentar:* ${input.inquiry}\n\n*Behandle saken:* https://teknologiporten.no/intern/support_case/`,
        };

        await fetch(SLACK_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(slackMessage),
        });
        if (error) handleSupabaseError(error);
        return data?.[0] || null;
      } catch (error) {
        console.error("Error creating support case:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create support case",
        });
      }
    }),

  // Updates an existing support case
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        data: supportCaseSchema.partial(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const { data, error } = await ctx.supabase
          .from("SupportCase")
          .update(input.data)
          .eq("id", input.id)
          .select();
        if (error) handleSupabaseError(error);
        return data?.[0] || null;
      } catch (error) {
        console.error("Error updating support case:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update support case",
        });
      }
    }),

  // Deletes a support case by ID
  delete: protectedProcedure
    .input(z.number())
    .mutation(async ({ ctx, input }) => {
      try {
        const { error } = await ctx.supabase
          .from("SupportCase")
          .delete()
          .eq("id", input);
        if (error) handleSupabaseError(error);
        return { success: true };
      } catch (error) {
        console.error("Error deleting support case:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to delete support case",
        });
      }
    }),

  // Deletes all support cases
  deleteAll: protectedProcedure.mutation(async ({ ctx }) => {
    try {
      const { error } = await ctx.supabase
        .from("SupportCase")
        .delete()
        .gte("id", 0);
      if (error) handleSupabaseError(error);
      return { success: true };
    } catch (error) {
      console.error("Error deleting all support cases:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to delete all support cases",
      });
    }
  }),

  solve: protectedProcedure
    .input(z.number())
    .mutation(async ({ ctx, input }) => {
      try {
        const { data, error } = await ctx.supabase
          .from("SupportCase")
          .update({ resolved: true })
          .eq("id", input)
          .select();

        if (error) handleSupabaseError(error);

        const caseData = data?.[0];

        // 📨 Fetch user's email (assuming you have a relation to Student/User table)
        const { data: userData, error: userError } = await ctx.supabase
          .from("User") // or "Student", depends on your schema
          .select("email, name")
          .eq("id", caseData?.student_id)
          .single();

        if (userError || !userData?.email) {
          console.warn("Could not fetch email for supportcase");
          return caseData;
        }

        // 📨 Send the email
        await resend.emails.send({
          from: "support@teknologiporten.com",
          to: [userData.email],
          subject: "Din supportsak er løst",
          html: `<p>Hei ${userData.name || "student"},</p>
             <p>Vi har nå løst din supportsak. Gå til portalen for å se detaljer.</p>
             <p>Hilsen Teknologiporten</p>`,
        });

        return caseData;
      } catch (error) {
        console.error("Error solving support case:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to solve support case",
        });
      }
    }),
});
