import { baseProcedure, createTRPCRouter } from "../trpc/init";

export const companiesRouter = createTRPCRouter({
  getAll: baseProcedure.query(async ({ ctx }) => {
    const result = await ctx.supabase.from("Company").select();
    return result.data;
  }),
  getOne: baseProcedure.input(Number).query(async ({ ctx, input }) => {
    const result = await ctx.supabase
      .from("Company")
      .select()
      .limit(1)
      .eq("org_number", input)
      .single();
    return result.data;
  }),
});
