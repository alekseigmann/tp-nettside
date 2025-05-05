import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { baseProcedure, createTRPCRouter } from "../trpc/init";

// URL for the Slack webhook, mabe move to .env
const SLACK_WEBHOOK_URL = 'https://hooks.slack.com/services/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';


const contactSchema = z.object({
  casetype: z.string().min(1, "Case type is required"),
  inquiry: z.string().min(1, "Inquiry message is required"),
  student: z.string().min(1, "Student ID is required"),
});


export const supportcaseRouter = createTRPCRouter({
  
  submitInquiry: baseProcedure
    .input(contactSchema)
    .mutation(async ({ input }) => {
      const { casetype, inquiry, student } = input;

      try {
        const slackMessage = {
          text: `*Nytt support-skjema levert inn av:* ${student}\n*Saken gjelder:* ${casetype}\n*Studentens kommentar:* ${inquiry}\n\n*Behandle saken:* https://teknologiporten.no/intern/support_case/`,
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
});