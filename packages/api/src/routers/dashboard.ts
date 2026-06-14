import { createTRPCRouter, protectedProcedure } from "../trpc.js";
import { saveDashboardLayoutSchema, type DashboardLayout } from "@commonplace/validators/dashboard";
import { randomUUID } from "crypto";

const DEFAULT_LAYOUT: DashboardLayout = {
  columns: 3,
  items: [
    {
      widgetId: randomUUID(),
      widget: { type: "recent", limit: 10, displayMode: "card" },
      x: 0,
      y: 0,
      w: 2,
      h: 3,
    },
    {
      widgetId: randomUUID(),
      widget: { type: "daily-highlight" },
      x: 2,
      y: 0,
      w: 1,
      h: 2,
    },
  ],
};

export const dashboardRouter = createTRPCRouter({
  getLayout: protectedProcedure.query(async ({ ctx }) => {
    const layout = await ctx.db.dashboardLayout.findUnique({
      where: { userId: ctx.user.id },
    });

    if (!layout) {
      const created = await ctx.db.dashboardLayout.create({
        data: { userId: ctx.user.id, layout: DEFAULT_LAYOUT },
      });
      return created.layout as DashboardLayout;
    }

    return layout.layout as DashboardLayout;
  }),

  saveLayout: protectedProcedure.input(saveDashboardLayoutSchema).mutation(async ({ ctx, input }) => {
    await ctx.db.dashboardLayout.upsert({
      where: { userId: ctx.user.id },
      update: { layout: input.layout },
      create: { userId: ctx.user.id, layout: input.layout },
    });
    return { success: true };
  }),
});
