import { createTRPCRouter } from "./trpc.js";
import { entriesRouter } from "./routers/entries.js";
import { collectionsRouter } from "./routers/collections.js";
import { dashboardRouter } from "./routers/dashboard.js";
import { usersRouter } from "./routers/users.js";
import { socialRouter } from "./routers/social.js";

export const appRouter = createTRPCRouter({
  entries: entriesRouter,
  collections: collectionsRouter,
  dashboard: dashboardRouter,
  users: usersRouter,
  social: socialRouter,
});

export type AppRouter = typeof appRouter;
