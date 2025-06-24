import { CreateGroupSchema, GroupSchema } from "@/schemas";
import { handleSupabaseError } from "@/server/errorHandlers";
import { TRPCError } from "@trpc/server";
import {
  baseProcedure,
  createTRPCRouter,
  protectedProcedure,
} from "../trpc/init";

export const groupsRouter = createTRPCRouter({
  getAll: baseProcedure.query(async ({ ctx }) => {
    const result = await ctx.supabase.from("Group").select();
    return result.data;
  }),

  getById: baseProcedure
    .input(GroupSchema.pick({ id: true }))
    .query(async ({ ctx, input }) => {
      const result = await ctx.supabase
        .from("Group")
        .select()
        .eq("id", input.id);

      if (result.error) handleSupabaseError(result.error);
      return result.data;
    }),

  getParentById: baseProcedure
    .input(GroupSchema.pick({ id: true }))
    .query(async ({ ctx, input }) => {
      const result = await ctx.supabase
        .from("Group")
        .select("parent_group")
        .eq("id", input.id);

      if (result.error != null) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: result.error.message,
        });
      }
      return result;
    }),

  getChildrenById: baseProcedure
    .input(GroupSchema.pick({ id: true }))
    .query(async ({ ctx, input }) => {
      const result = await ctx.supabase
        .from("Group")
        .select()
        .eq("parent_group", input.id);

      if (result.error) handleSupabaseError(result.error);

      return result.data;
    }),

  // Get all study programs (top-level groups without a parent)
  getStudyPrograms: baseProcedure.query(async ({ ctx }) => {
    const result = await ctx.supabase
      .from("Group")
      .select()
      .is("parent_group", null);

    if (result.error) handleSupabaseError(result.error);
    return result.data;
  }),

  // Get specializations for a specific study program
  getSpecializations: baseProcedure
    .input(GroupSchema.pick({ id: true }))
    .query(async ({ ctx, input }) => {
      const result = await ctx.supabase
        .from("Group")
        .select()
        .eq("parent_group", input.id);

      if (result.error) handleSupabaseError(result.error);
      return result.data;
    }),

  // Get all specializations (groups with a parent)
  getAllSpecializations: baseProcedure.query(async ({ ctx }) => {
    const result = await ctx.supabase
      .from("Group")
      .select()
      .not("parent_group", "is", null);

    if (result.error) handleSupabaseError(result.error);
    return result.data;
  }),

  create: protectedProcedure
    .input(CreateGroupSchema)
    .mutation(async ({ ctx, input }) => {
      const parent_group = await ctx.supabase
        .from("Group")
        .select("id")
        .eq("name", input.parent_group_name);

      if (parent_group.error) handleSupabaseError(parent_group.error);

      const result = await ctx.supabase
        .from("Group")
        .insert([
          {
            parent_group: parent_group.data?.[0]?.id,
            name: input.name,
            contact_email: input.contact_email,
          },
        ])
        .select();

      if (result.error) handleSupabaseError(result.error);
      return result.data;
    }),
});
