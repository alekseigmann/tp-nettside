import { Resend } from "resend";
import { z } from "zod";
import { render } from "@react-email/render";

import {
  baseProcedure,
  createTRPCRouter,
  protectedProcedure,
} from "../trpc/init";

import SupportConfirmationEmail from "@/emails/SupportConfirmationEmail";

const resend = new Resend(process.env.RESEND_API_KEY!);

export const emailRouter = createTRPCRouter({
  send: protectedProcedure
    .input(
      z.object({
        to: z.string().email(),
        subject: z.string(),
        userName: z.string(),
        caseType: z.string(),
        inquiry: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const html = await render(
          SupportConfirmationEmail({
            userName: input.userName,
            caseType: input.caseType,
            inquiry: input.inquiry,
          })
        );

        const response = await resend.emails.send({
          from: "support@tpnewsite.teknologiporten.no",
          to: [input.to],
          subject: input.subject,
          html,
        });

        return { success: true, response };
      } catch (error) {
        console.error("Failed to send email:", error);
        return { success: false, error };
      }
    }),
});
