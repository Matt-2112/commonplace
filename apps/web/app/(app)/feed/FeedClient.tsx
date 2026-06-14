"use client";

import { trpc } from "@/lib/trpc/client";
import { EntryCard } from "@commonplace/ui";
import { Avatar } from "@commonplace/ui";

export function FeedClient() {
  const { data, isLoading, fetchNextPage, hasNextPage } = trpc.social.getFeed.useInfiniteQuery(
    { limit: 20 },
    { getNextPageParam: (page) => page.nextCursor },
  );

  const items = data?.pages.flatMap((p) => p.items) ?? [];

  if (isLoading) {
    return (
      <div className="p-6 flex justify-center">
        <div className="text-gray-400">Loading feed…</div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="p-6 max-w-2xl mx-auto text-center py-16">
        <h2 className="text-xl font-serif font-semibold text-gray-900 mb-2">Your feed is empty</h2>
        <p className="text-gray-500">Follow other users from the Explore page to see their public entries here.</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-serif font-bold text-gray-900">Following</h1>

      {items.map((event) => (
        <div key={event.id} className="space-y-2">
          <div className="flex items-center gap-2">
            <Avatar name={event.actor.displayName} url={event.actor.avatarUrl} size="sm" />
            <span className="text-sm text-gray-600">
              <span className="font-medium text-gray-900">@{event.actor.username}</span>{" "}
              {event.kind === "ENTRY_PUBLISHED" ? "added an entry" : "created a collection"}
            </span>
            <span className="text-xs text-gray-400 ml-auto">
              {new Date(event.createdAt).toLocaleDateString()}
            </span>
          </div>
          {event.subject && (
            <EntryCard
              content={event.subject.content}
              attribution={event.subject.attribution}
              kind={event.subject.kind}
              tags={event.subject.tags}
            />
          )}
        </div>
      ))}

      {hasNextPage && (
        <button
          onClick={() => fetchNextPage()}
          className="w-full border border-gray-200 rounded-xl py-3 text-sm text-gray-500 hover:bg-gray-50 transition-colors"
        >
          Load more
        </button>
      )}
    </div>
  );
}
