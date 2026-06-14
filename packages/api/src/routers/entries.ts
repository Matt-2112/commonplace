import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "../trpc.js";
import {
  createEntrySchema,
  updateEntrySchema,
  entryFiltersSchema,
} from "@commonplace/validators/entry";

export const entriesRouter = createTRPCRouter({
  list: protectedProcedure.input(entryFiltersSchema).query(async ({ ctx, input }) => {
    const { search, tag, kind, collectionId, cursor, limit } = input;

    const where = {
      userId: ctx.user.id,
      ...(kind && { kind }),
      ...(tag && { tags: { has: tag } }),
      ...(search && {
        OR: [
          { content: { contains: search, mode: "insensitive" as const } },
          { attribution: { contains: search, mode: "insensitive" as const } },
        ],
      }),
      ...(collectionId && {
        collections: { some: { collectionId } },
      }),
    };

    const items = await ctx.db.entry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit + 1,
      cursor: cursor ? { id: cursor } : undefined,
      include: {
        collections: { select: { collectionId: true } },
      },
    });

    let nextCursor: string | undefined;
    if (items.length > limit) {
      nextCursor = items.pop()!.id;
    }

    return { items, nextCursor };
  }),

  byId: protectedProcedure.input(z.object({ id: z.string().uuid() })).query(async ({ ctx, input }) => {
    const entry = await ctx.db.entry.findUnique({
      where: { id: input.id },
      include: { collections: { include: { collection: true } } },
    });
    if (!entry) throw new TRPCError({ code: "NOT_FOUND" });
    if (entry.userId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN" });
    return entry;
  }),

  publicByUser: publicProcedure
    .input(z.object({ username: z.string(), cursor: z.string().optional(), limit: z.number().default(20) }))
    .query(async ({ ctx, input }) => {
      const user = await ctx.db.user.findUnique({ where: { username: input.username } });
      if (!user || !user.isPublic) throw new TRPCError({ code: "NOT_FOUND" });

      const items = await ctx.db.entry.findMany({
        where: { userId: user.id, isPublic: true },
        orderBy: { createdAt: "desc" },
        take: input.limit + 1,
        cursor: input.cursor ? { id: input.cursor } : undefined,
      });

      let nextCursor: string | undefined;
      if (items.length > input.limit) nextCursor = items.pop()!.id;
      return { items, nextCursor };
    }),

  create: protectedProcedure.input(createEntrySchema).mutation(async ({ ctx, input }) => {
    const { collectionIds, ...entryData } = input;

    const entry = await ctx.db.entry.create({
      data: {
        ...entryData,
        userId: ctx.user.id,
        ...(collectionIds?.length && {
          collections: {
            create: collectionIds.map((collectionId, i) => ({
              collectionId,
              position: i,
            })),
          },
        }),
      },
    });

    if (entry.isPublic) {
      await ctx.db.feedEvent.create({
        data: {
          actorId: ctx.user.id,
          kind: "ENTRY_PUBLISHED",
          subjectId: entry.id,
          subjectKind: "entry",
        },
      });
    }

    return entry;
  }),

  update: protectedProcedure.input(updateEntrySchema).mutation(async ({ ctx, input }) => {
    const { id, ...data } = input;

    const existing = await ctx.db.entry.findUnique({ where: { id } });
    if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
    if (existing.userId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN" });

    const wasPublic = existing.isPublic;
    const entry = await ctx.db.entry.update({ where: { id }, data });

    if (!wasPublic && entry.isPublic) {
      await ctx.db.feedEvent.create({
        data: {
          actorId: ctx.user.id,
          kind: "ENTRY_PUBLISHED",
          subjectId: entry.id,
          subjectKind: "entry",
        },
      });
    }

    return entry;
  }),

  delete: protectedProcedure.input(z.object({ id: z.string().uuid() })).mutation(async ({ ctx, input }) => {
    const existing = await ctx.db.entry.findUnique({ where: { id: input.id } });
    if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
    if (existing.userId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN" });

    await ctx.db.entry.delete({ where: { id: input.id } });
    return { id: input.id };
  }),

  tags: protectedProcedure.query(async ({ ctx }) => {
    const result = await ctx.db.$queryRaw<{ tag: string }[]>`
      SELECT DISTINCT UNNEST(tags) as tag
      FROM entries
      WHERE "userId" = ${ctx.user.id}::uuid
      ORDER BY tag
    `;
    return result.map((r) => r.tag);
  }),
});
