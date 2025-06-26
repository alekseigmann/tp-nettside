import { handleSupabaseError } from "@/server/errorHandlers";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  baseProcedure,
  createTRPCRouter,
  protectedProcedure,
} from "../trpc/init";

// URL for the Slack webhook, mabe move to .env
const SLACK_WEBHOOK_URL =
  "https://hooks.slack.com/services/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";

const supportCaseSchema = z.object({
  inquiry: z.string().nullable(),
  last_response: z.string().nullable(),
  status: z.boolean().nullable(),
  student: z.string().nullable(),
  type: z.string().nullable(),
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


  getAll: baseProcedure.query(async ({ ctx }) => {
    try {
      const result = await ctx.supabase.from("SupportCase").select("*");
      if (result.error) handleSupabaseError(result.error);
      return result.data;
    } catch (error) {
      console.error("Error fetching support cases:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to fetch support cases" });
    }
  }),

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
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to fetch support case" });
    }
  }),

  create: protectedProcedure.input(supportCaseSchema).mutation(async ({ ctx, input }) => {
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
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to create support case" });
    }
  }),

  update: protectedProcedure.input(z.object({
    id: z.number(),
    data: supportCaseSchema.partial(),
  })).mutation(async ({ ctx, input }) => {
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
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to update support case" });
    }
  }),

  delete: protectedProcedure.input(z.number()).mutation(async ({ ctx, input }) => {
    try {
      const { error } = await ctx.supabase.from("SupportCase").delete().eq("id", input);
      if (error) handleSupabaseError(error);
      return { success: true };
    } catch (error) {
      console.error("Error deleting support case:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to delete support case" });
    }
  }),

  deleteAll: protectedProcedure.mutation(async ({ ctx }) => {
  try {
    const { error } = await ctx.supabase.from("SupportCase").delete().neq("id", null);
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
});
