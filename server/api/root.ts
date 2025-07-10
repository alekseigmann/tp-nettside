import { studentsRouter } from "./routes/students";
import { groupsRouter } from "./routes/groups";
import { jobsRouter } from "./routes/jobs";
import { companiesRouter } from "./routes/companies";
import { membershipsRouter } from "./routes/memberships";
import { eventsRouter } from "./routes/events";
import { adminRouter } from "./routes/admin";
import { poolsRouter } from "./routes/pools";
import { registrationsRouter } from "./routes/registrations";
import { penaltiesRouter } from "./routes/penalties";
import { supportcaseRouter } from "./routes/supportcase";
import { createCallerFactory, createTRPCRouter } from "./trpc/init";
import { supportMessagesRouter } from "./routes/supportmessage";
import { emailRouter } from "./routes/email";

export const appRouter = createTRPCRouter({
  students: studentsRouter,
  groups: groupsRouter,
  jobs: jobsRouter,
  companies: companiesRouter,
  memberships: membershipsRouter,
  events: eventsRouter,
  admin: adminRouter,
  pools: poolsRouter,
  registrations: registrationsRouter,
  penalties: penaltiesRouter,
  supportcase: supportcaseRouter,
  supportmessage: supportMessagesRouter,
  email: emailRouter,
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
