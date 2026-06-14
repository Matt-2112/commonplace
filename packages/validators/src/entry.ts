import { z } from "zod";

export const EntryKind = z.enum(["QUOTE", "PROVERB", "APHORISM", "NOTE", "LINK"]);
export type EntryKind = z.infer<typeof EntryKind>;

export const createEntrySchema = z.object({
  content: z.string().min(1, "Content is required").max(5000),
  attribution: z.string().max(500).optional(),
  sourceUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  kind: EntryKind.default("QUOTE"),
  tags: z.array(z.string().min(1).max(50)).max(20).default([]),
  isPublic: z.boolean().default(false),
  collectionIds: z.array(z.string().uuid()).optional(),
});

export const updateEntrySchema = createEntrySchema.partial().extend({
  id: z.string().uuid(),
});

export const entryFiltersSchema = z.object({
  search: z.string().optional(),
  tag: z.string().optional(),
  kind: EntryKind.optional(),
  collectionId: z.string().uuid().optional(),
  cursor: z.string().optional(),
  limit: z.number().int().min(1).max(100).default(20),
});
