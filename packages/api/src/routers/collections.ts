import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc.js";
import {
  createCollectionSchema,
  updateCollectionSchema,
  reorderCollectionEntriesSchema,
} from "@commonplace/validators/collection";

export const collectionsRouter = createTRPCRouter({
  list: protectedProcedure.query(async ({ ctx }) => {
    return ctx.db.collection.findMany({
      where: { userId: ctx.user.id },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { entries: true } } },
    });
  }),

  byId: protectedProcedure.input(z.object({ id: z.string().uuid() })).query(async ({ ctx, input }) => {
    const collection = await ctx.db.collection.findUnique({
      where: { id: input.id },
      include: {
        entries: {
          orderBy: { position: "asc" },
          include: { entry: true },
        },
      },
    });
    if (!collection) throw new TRPCError({ code: "NOT_FOUND" });
    if (collection.userId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN" });
    return collection;
  }),

  create: protectedProcedure.input(createCollectionSchema).mutation(async ({ ctx, input }) => {
    const maxOrder = await ctx.db.collection.aggregate({
      where: { userId: ctx.user.id },
      _max: { sortOrder: true },
    });

    return ctx.db.collection.create({
      data: {
        ...input,
        userId: ctx.user.id,
        sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
      },
    });
  }),

  update: protectedProcedure.input(updateCollectionSchema).mutation(async ({ ctx, input }) => {
    const { id, ...data } = input;
    const existing = await ctx.db.collection.findUnique({ where: { id } });
    if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
    if (existing.userId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN" });
    return ctx.db.collection.update({ where: { id }, data });
  }),

  delete: protectedProcedure.input(z.object({ id: z.string().uuid() })).mutation(async ({ ctx, input }) => {
    const existing = await ctx.db.collection.findUnique({ where: { id: input.id } });
    if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
    if (existing.userId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN" });
    await ctx.db.collection.delete({ where: { id: input.id } });
    return { id: input.id };
  }),

  addEntry: protectedProcedure
    .input(z.object({ collectionId: z.string().uuid(), entryId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const [collection, entry] = await Promise.all([
        ctx.db.collection.findUnique({ where: { id: input.collectionId } }),
        ctx.db.entry.findUnique({ where: { id: input.entryId } }),
      ]);
      if (!collection || !entry) throw new TRPCError({ code: "NOT_FOUND" });
      if (collection.userId !== ctx.user.id || entry.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const maxPosition = await ctx.db.collectionEntry.aggregate({
        where: { collectionId: input.collectionId },
        _max: { position: true },
      });

      return ctx.db.collectionEntry.create({
        data: {
          collectionId: input.collectionId,
          entryId: input.entryId,
          position: (maxPosition._max.position ?? -1) + 1,
        },
      });
    }),

  removeEntry: protectedProcedure
    .input(z.object({ collectionId: z.string().uuid(), entryId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const collection = await ctx.db.collection.findUnique({ where: { id: input.collectionId } });
      if (!collection) throw new TRPCError({ code: "NOT_FOUND" });
      if (collection.userId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN" });

      await ctx.db.collectionEntry.delete({
        where: { collectionId_entryId: { collectionId: input.collectionId, entryId: input.entryId } },
      });
      return { collectionId: input.collectionId, entryId: input.entryId };
    }),

  reorderEntries: protectedProcedure
    .input(reorderCollectionEntriesSchema)
    .mutation(async ({ ctx, input }) => {
      const collection = await ctx.db.collection.findUnique({ where: { id: input.collectionId } });
      if (!collection) throw new TRPCError({ code: "NOT_FOUND" });
      if (collection.userId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN" });

      await ctx.db.$transaction(
        input.entryIds.map((entryId, position) =>
          ctx.db.collectionEntry.update({
            where: { collectionId_entryId: { collectionId: input.collectionId, entryId } },
            data: { position },
          }),
        ),
      );
      return { success: true };
    }),
});
