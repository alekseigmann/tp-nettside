import { appRouter } from "@/server/api/root";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { createTRPCContext } from "../../../../server/api/trpc/init";

const handler = (req: Request) =>
  fetchRequestHandler({
    endpoint: "/api/trpc",
    req,
    router: appRouter,
    createContext: async (opts) => {
      // Create a wrapper that adapts the fetchRequestHandler context format to our createTRPCContext format
      return createTRPCContext({ headers: opts.req.headers });
    },
  });

export { handler as GET, handler as POST };
