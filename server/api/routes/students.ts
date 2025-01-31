import { createTRPCRouter, baseProcedure } from "../trpc/init";

export const studentsRouter = createTRPCRouter({
  getAll: baseProcedure.query(async ({ ctx }) => {
    const result = await ctx.supabase.from("Student").select();
    return result.data;
  }),
});
