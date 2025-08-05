import { handleSupabaseError } from "@/server/errorHandlers";
import { z } from "zod";
import {
  baseProcedure,
  createTRPCRouter,
  protectedProcedure,
} from "../trpc/init";

const supportMessageSchema = z.object({
  is_admin: z.boolean().nullable(),
  support_case: z.number().nullable(),
  text: z.string().nullable(),
});

export const supportMessagesRouter = createTRPCRouter({
  getByCase: baseProcedure.input(z.number()).query(async ({ ctx, input }) => {
    const result = await ctx.supabase
      .from("SupportMessage")
      .select("*")
      .eq("support_case", input)
      .order("created_at", { ascending: true });

    if (result.error) handleSupabaseError(result.error);
    return result.data;
  }),

  create: protectedProcedure
    .input(supportMessageSchema)
    .mutation(async ({ ctx, input }) => {
      const { data, error } = await ctx.supabase
        .from("SupportMessage")
        .insert([input])
        .select();

      if (error) handleSupabaseError(error);

      // Optionally update last_response on related SupportCase
      if (input.support_case) {
        await ctx.supabase
          .from("SupportCase")
          .update({ last_response: new Date().toISOString() })
          .eq("id", input.support_case);
      }

      return data?.[0] || null;
    }),

  delete: protectedProcedure
    .input(z.number())
    .mutation(async ({ ctx, input }) => {
      const { error } = await ctx.supabase
        .from("SupportMessage")
        .delete()
        .eq("id", input);

      if (error) handleSupabaseError(error);
      return { success: true };
    }),
});
