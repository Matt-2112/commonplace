import { z } from "zod";

export const createCollectionSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().max(500).optional(),
  coverColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Must be a hex color")
    .optional(),
  isPublic: z.boolean().default(false),
});

export const updateCollectionSchema = createCollectionSchema.partial().extend({
  id: z.string().uuid(),
});

export const reorderCollectionEntriesSchema = z.object({
  collectionId: z.string().uuid(),
  entryIds: z.array(z.string().uuid()),
});
