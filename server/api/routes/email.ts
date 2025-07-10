import { Resend } from 'resend';
import { z } from 'zod';
import {
  baseProcedure,
  createTRPCRouter,
  protectedProcedure,
} from "../trpc/init";

const resend = new Resend(process.env.RESEND_API_KEY!);

export const emailRouter = createTRPCRouter({
  send: protectedProcedure
    .input(
      z.object({
        to: z.string().email(),
        subject: z.string(),
        html: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const response = await resend.emails.send({
          from: 'support@tpnewsite.teknologiporten.no', // must be a verified domain
          to: [input.to],
          subject: input.subject,
          html: input.html,
        });

        return { success: true, response };
      } catch (error) {
        console.error('Failed to send email:', error);
        return { success: false, error };
      }
    }),
});