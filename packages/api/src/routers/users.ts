import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "../trpc.js";
import { updateProfileSchema, claimUsernameSchema } from "@commonplace/validators/user";

export const usersRouter = createTRPCRouter({
  me: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.db.user.findUnique({ where: { id: ctx.user.id } });
    if (!user) throw new TRPCError({ code: "NOT_FOUND" });
    return user;
  }),

  byUsername: publicProcedure.input(z.object({ username: z.string() })).query(async ({ ctx, input }) => {
    const user = await ctx.db.user.findUnique({
      where: { username: input.username },
      select: {
        id: true,
        username: true,
        displayName: true,
        bio: true,
        avatarUrl: true,
        isPublic: true,
        createdAt: true,
        _count: { select: { followers: true, following: true } },
      },
    });
    if (!user || !user.isPublic) throw new TRPCError({ code: "NOT_FOUND" });
    return user;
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
      const items = await ctx.db.user.findMany({
        where: { isPublic: true },
        orderBy: { createdAt: "desc" },
        take: input.limit + 1,
        cursor: input.cursor ? { id: input.cursor } : undefined,
        select: {
          id: true,
          username: true,
          displayName: true,
          bio: true,
          avatarUrl: true,
          createdAt: true,
          _count: { select: { entries: true, followers: true } },
        },
      });

      let nextCursor: string | undefined;
      if (items.length > input.limit) nextCursor = items.pop()!.id;
      return { items, nextCursor };
    }),
});
