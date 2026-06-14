import { z } from "zod";

const displayMode = z.enum(["card", "list", "masonry"]);

const widgetSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("collection"),
    collectionId: z.string().uuid(),
    displayMode: displayMode.default("card"),
  }),
  z.object({
    type: z.literal("daily-highlight"),
    filterTag: z.string().optional(),
  }),
  z.object({
    type: z.literal("recent"),
    limit: z.number().int().min(1).max(50).default(10),
    displayMode: z.enum(["card", "list"]).default("card"),
  }),
  z.object({
    type: z.literal("tag-cloud"),
  }),
]);

export const gridItemSchema = z.object({
  widgetId: z.string().uuid(),
  widget: widgetSchema,
  x: z.number().int().min(0).max(2),
  y: z.number().int().min(0),
  w: z.number().int().min(1).max(3),
  h: z.number().int().min(1).max(6),
});

export const dashboardLayoutSchema = z.object({
  columns: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(3),
  items: z.array(gridItemSchema).max(20),
});

export type Widget = z.infer<typeof widgetSchema>;
export type GridItem = z.infer<typeof gridItemSchema>;
export type DashboardLayout = z.infer<typeof dashboardLayoutSchema>;

export const saveDashboardLayoutSchema = z.object({
  layout: dashboardLayoutSchema,
});
