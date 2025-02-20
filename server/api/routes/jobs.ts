import { baseProcedure, createTRPCRouter } from "../trpc/init";

export const jobsRouter = createTRPCRouter({
  getAll: baseProcedure.query(async ({ ctx }) => {
    const result = await ctx.supabase.from("JobListing").select();
    return result.data;
  }),
  getOne: baseProcedure.input(String).query(async ({ ctx, input }) => {
    const result = await ctx.supabase
      .from("JobListing")
      .select()
      .limit(1)
      .eq("id", input)
      .single();
    return result.data;
  }),
});
