import { createTRPCRouter } from "./trpc";
import { entriesRouter } from "./routers/entries";
import { collectionsRouter } from "./routers/collections";
import { dashboardRouter } from "./routers/dashboard";
import { usersRouter } from "./routers/users";
import { socialRouter } from "./routers/social";

export const appRouter = createTRPCRouter({
  entries: entriesRouter,
  collections: collectionsRouter,
  dashboard: dashboardRouter,
  users: usersRouter,
  social: socialRouter,
});

export type AppRouter = typeof appRouter;
