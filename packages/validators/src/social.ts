import { z } from "zod";

export const followSchema = z.object({
  userId: z.string().uuid(),
});

export const feedCursorSchema = z.object({
  cursor: z.string().optional(),
  limit: z.number().int().min(1).max(50).default(20),
});
