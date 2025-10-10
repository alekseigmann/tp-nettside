import { supabase, supabaseAdmin } from "@/server/db";
import { createClient } from "@/utils/supabase/server";
import { initTRPC, TRPCError } from "@trpc/server";
import { cache } from "react";

/**
 * 1. CONTEXT
 *
 * This section defines the "contexts" that are available in the backend API.
 *
 * These allow you to access things when processing a request, like the database, the session, etc.
 *
 * This helper generates the "internals" for a tRPC context. The API handler and RSC clients each
 * wrap this and provides the required context.
 *
 * @see https://trpc.io/docs/server/context
 */
export const createTRPCContext = cache(
  async (opts: { headers?: Headers } = {}) => {
    try {
      // Create a fresh Supabase client instance with cookies
      const serverSupabase = await createClient();

      // Get the authenticated user directly from Supabase Auth server for security
      const {
        data: { user },
        error: userError,
      } = await serverSupabase.auth.getUser();

      if (userError) {
        // console.error(
        //   "Error getting authenticated user in tRPC context:",
        //   userError
        // );
      }

      const { data: getUserRole, error: isUserRoleError } = await serverSupabase
        .from("user_roles")
        .select("role")
        .eq("id", user?.id)
        .single();

      if (isUserRoleError) {
        // console.error(
        //   "Error getting user role in tRPC context:",
        //   isUserRoleError
        // );
      }

      const isAdmin = getUserRole?.role === "admin";

      // Still get the session for other session data if needed
      const {
        data: { session },
        error: sessionError,
      } = await serverSupabase.auth.getSession();

      if (sessionError) {
        // console.error("Error getting session in tRPC context:", sessionError);
      }

      return {
        supabase: serverSupabase,
        supabaseAdmin: supabaseAdmin ?? null,
        session,
        user: {
          ...user,
          isAdmin,
        },
      };
    } catch (error) {
      console.error("Error in createTRPCContext:", error);
      return {
        supabase,
        supabaseAdmin: supabaseAdmin ?? null,
        session: null,
        user: null,
      };
    }
  }
);

/**
 * 2. INITIALIZATION
 *
 * This is where the tRPC API is initialized, connecting the context and transformer. We also parse
 * ZodErrors so that you get typesafety on the frontend if your procedure fails due to validation
 * errors on the backend.
 */
const t = initTRPC.context<typeof createTRPCContext>().create({
  /**
   * @see https://trpc.io/docs/server/data-transformers
   */
  // transformer: superjson,
});

/**
 * Create a server-side caller.
 *
 * @see https://trpc.io/docs/server/server-side-calls
 */
export const createCallerFactory = t.createCallerFactory;

/**
 * 3. ROUTER & PROCEDURE (THE IMPORTANT BIT)
 *
 * These are the pieces you use to build your tRPC API. You should import these a lot in the
 * "/src/server/api/routers" directory.
 */

/**
 * This is how you create new routers and sub-routers in your tRPC API.
 *
 * @see https://trpc.io/docs/router
 */
export const createTRPCRouter = t.router;

/**
 * Middleware for timing procedure execution and adding an artificial delay in development.
 *
 * You can remove this if you don't like it, but it can help catch unwanted waterfalls by simulating
 * network latency that would occur in production but not in local development.
 */
const timingMiddleware = t.middleware(async ({ next, path }) => {
  const start = Date.now();

  if (t._config.isDev) {
    // artificial delay in dev
    const waitMs = Math.floor(Math.random() * 400) + 100;
    await new Promise((resolve) => setTimeout(resolve, waitMs));
  }

  const result = await next();

  const end = Date.now();
  console.log(`[TRPC] ${path} took ${end - start}ms to execute`);

  return result;
});

/**
 * Authentication middleware to ensure the user is logged in
 */
const authMiddleware = t.middleware(async ({ ctx, next }) => {
  // Log the authentication attempt for debugging
  if (!ctx.session || !ctx.user) {
    console.error("[TRPC] Auth middleware - No session or user found");
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "You must be logged in to access this resource",
    });
  }

  return next({
    ctx: {
      // Infers the `session` as non-nullable
      session: ctx.session,
      user: ctx.user,
    },
  });
});

/**
 * Public (unauthenticated) procedure
 *
 * This is the base piece you use to build new queries and mutations on your tRPC API. It does not
 * guarantee that a user querying is authorized, but you can still access user session data if they
 * are logged in.
 */
export const baseProcedure = t.procedure;

/**
 * Protected (authenticated) procedure
 *
 * This is the base piece you use to build new queries and mutations that require authentication.
 * It verifies the session is valid and guarantees ctx.session.user is not null.
 */
export const protectedProcedure = t.procedure
  .use(authMiddleware)
  .use(timingMiddleware);

export const adminProcedure = t.procedure
  .use(authMiddleware)
  .use(timingMiddleware)
  .use(async ({ ctx, next }) => {
    if (!ctx.user?.isAdmin) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "You must be an admin to access this resource",
      });
    }

    return next();
  });
