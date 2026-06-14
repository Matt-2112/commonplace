import { TRPCError } from "@trpc/server";
import { createTRPCRouter, protectedProcedure } from "../trpc";
import { followSchema, feedCursorSchema } from "@commonplace/validators/social";

export const socialRouter = createTRPCRouter({
  follow: protectedProcedure.input(followSchema).mutation(async ({ ctx, input }) => {
    if (input.userId === ctx.user.id) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "Cannot follow yourself" });
    }
    return ctx.db.follow.upsert({
      where: { followerId_followingId: { followerId: ctx.user.id, followingId: input.userId } },
      create: { followerId: ctx.user.id, followingId: input.userId },
      update: {},
    });
  }),

  unfollow: protectedProcedure.input(followSchema).mutation(async ({ ctx, input }) => {
    await ctx.db.follow.deleteMany({
      where: { followerId: ctx.user.id, followingId: input.userId },
    });
    return { success: true };
  }),

  isFollowing: protectedProcedure.input(followSchema).query(async ({ ctx, input }) => {
    const follow = await ctx.db.follow.findUnique({
      where: { followerId_followingId: { followerId: ctx.user.id, followingId: input.userId } },
    });
    return { following: !!follow };
  }),

  getFeed: protectedProcedure.input(feedCursorSchema).query(async ({ ctx, input }) => {
    const following = await ctx.db.follow.findMany({
      where: { followerId: ctx.user.id },
      select: { followingId: true },
    });
    const followingIds = following.map((f) => f.followingId);

    if (followingIds.length === 0) return { items: [], nextCursor: undefined };

    const events = await ctx.db.feedEvent.findMany({
      where: { actorId: { in: followingIds } },
      orderBy: { createdAt: "desc" },
      take: input.limit + 1,
      cursor: input.cursor ? { id: input.cursor } : undefined,
      include: {
        actor: {
          select: { id: true, username: true, displayName: true, avatarUrl: true },
        },
      },
    });

    let nextCursor: string | undefined;
    if (events.length > input.limit) nextCursor = events.pop()!.id;

    const entryIds = events
      .filter((e) => e.subjectKind === "entry")
      .map((e) => e.subjectId);

    const entries = await ctx.db.entry.findMany({
      where: { id: { in: entryIds }, isPublic: true },
    });
    const entriesById = Object.fromEntries(entries.map((e) => [e.id, e]));

    const items = events.map((event) => ({
      id: event.id,
      kind: event.kind,
      subjectId: event.subjectId,
      subjectKind: event.subjectKind,
      createdAt: event.createdAt,
      actor: {
        id: event.actor.id,
        username: event.actor.username,
        displayName: event.actor.displayName,
        avatarUrl: event.actor.avatarUrl,
      },
      subject: event.subjectKind === "entry" ? (entriesById[event.subjectId] ?? null) : null,
    }));

    return { items, nextCursor };
  }),
});
