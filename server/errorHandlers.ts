import { TRPCError } from "@trpc/server";

export const handleSupabaseError = (error: any) => {
  throw new TRPCError({
    code: "BAD_REQUEST",
    message: error.message,
  });
};
