import { createTRPCRouter, createCallerFactory } from "./trpc/init";
import { studentsRouter } from "./routes/students";

export const appRouter = createTRPCRouter({
  students: studentsRouter,
});
// export type definition of API
export type AppRouter = typeof appRouter;

/**
 * Create a server-side caller for the tRPC API.
 * @example
 * const trpc = createCaller(createContext);
 * const res = await trpc.post.all();
 *       ^? Post[]
 */
export const createCaller = createCallerFactory(appRouter);
