import { z } from "zod";

export const updateProfileSchema = z.object({
  displayName: z.string().min(1).max(100).optional(),
  bio: z.string().max(500).optional(),
  isPublic: z.boolean().optional(),
});

export const usernameSchema = z
  .string()
  .min(3, "Username must be at least 3 characters")
  .max(30, "Username must be at most 30 characters")
  .regex(
    /^[a-z0-9_-]+$/,
    "Username may only contain lowercase letters, numbers, underscores, and hyphens",
  );

export const claimUsernameSchema = z.object({
  username: usernameSchema,
});

export const registerProfileSchema = z.object({
  username: usernameSchema,
  displayName: z.string().min(1, "Display name is required").max(100),
});
