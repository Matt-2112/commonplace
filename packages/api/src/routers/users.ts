import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "../trpc";
import {
  updateProfileSchema,
  claimUsernameSchema,
  registerProfileSchema,
} from "@commonplace/validators/user";

export const usersRouter = createTRPCRouter({
  me: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.db.user.findUnique({ where: { id: ctx.user.id } });
    if (!user) throw new TRPCError({ code: "NOT_FOUND" });
    return user;
  }),

  // Completes onboarding: sets the real username + display name on the User row
  // and flips `onboarded`. A DB trigger already seeds a placeholder row at
  // signup, so this is normally an update; upsert + create keeps it correct for
  // legacy accounts created before the trigger existed. Idempotent on retry.
  register: protectedProcedure.input(registerProfileSchema).mutation(async ({ ctx, input }) => {
    const existingUsername = await ctx.db.user.findUnique({
      where: { username: input.username },
    });
    if (existingUsername && existingUsername.id !== ctx.user.id) {
      throw new TRPCError({ code: "CONFLICT", message: "Username is already taken" });
    }

    try {
      return await ctx.db.user.upsert({
        where: { id: ctx.user.id },
        create: {
          id: ctx.user.id,
          username: input.username,
          displayName: input.displayName,
          onboarded: true,
        },
        update: {
          username: input.username,
          displayName: input.displayName,
          onboarded: true,
        },
      });
    } catch (e: unknown) {
      const isUniqueError =
        typeof e === "object" &&
        e !== null &&
        "code" in e &&
        (e as { code: unknown }).code === "P2002";
      if (isUniqueError) {
        throw new TRPCError({ code: "CONFLICT", message: "Username is already taken" });
      }
      throw e;
    }
  }),

  byUsername: publicProcedure.input(z.object({ username: z.string() })).query(async ({ ctx, input }) => {
    const row = await ctx.db.user.findUnique({
      where: { username: input.username },
      include: {
        _count: { select: { followers: true, following: true } },
      },
    });
    if (!row || !row.isPublic) throw new TRPCError({ code: "NOT_FOUND" });
    return {
      id: row.id,
      username: row.username,
      displayName: row.displayName,
      bio: row.bio,
      avatarUrl: row.avatarUrl,
      isPublic: row.isPublic,
      createdAt: row.createdAt,
      followerCount: row._count.followers,
      followingCount: row._count.following,
    };
  }),

  checkUsername: publicProcedure.input(claimUsernameSchema).query(async ({ ctx, input }) => {
    const existing = await ctx.db.user.findUnique({ where: { username: input.username } });
    return { available: !existing };
  }),

  updateProfile: protectedProcedure.input(updateProfileSchema).mutation(async ({ ctx, input }) => {
    return ctx.db.user.update({ where: { id: ctx.user.id }, data: input });
  }),

  claimUsername: protectedProcedure.input(claimUsernameSchema).mutation(async ({ ctx, input }) => {
    try {
      return await ctx.db.user.update({
        where: { id: ctx.user.id },
        data: { username: input.username },
      });
    } catch (e: unknown) {
      const isPrismaUniqueError =
        typeof e === "object" &&
        e !== null &&
        "code" in e &&
        (e as { code: unknown }).code === "P2002";
      if (isPrismaUniqueError) {
        throw new TRPCError({ code: "CONFLICT", message: "Username is already taken" });
      }
      throw e;
    }
  }),

  publicList: publicProcedure
    .input(z.object({ cursor: z.string().optional(), limit: z.number().default(20) }))
    .query(async ({ ctx, input }) => {
      const rows = await ctx.db.user.findMany({
        where: { isPublic: true },
        orderBy: { createdAt: "desc" },
        take: input.limit + 1,
        cursor: input.cursor ? { id: input.cursor } : undefined,
        include: {
          _count: { select: { entries: true, followers: true } },
        },
      });

      let nextCursor: string | undefined;
      if (rows.length > input.limit) nextCursor = rows.pop()!.id;

      const items = rows.map(({ id, username, displayName, bio, avatarUrl, isPublic, createdAt, _count }) => ({
        id,
        username,
        displayName,
        bio,
        avatarUrl,
        isPublic,
        createdAt,
        entryCount: _count.entries,
        followerCount: _count.followers,
      }));

      return { items, nextCursor };
    }),
});
