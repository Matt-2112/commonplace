"use client";

import { trpc } from "@/lib/trpc/client";
import { type Widget } from "@commonplace/validators/dashboard";
import { EntryCard } from "@commonplace/ui";

interface WidgetRendererProps {
  widget: Widget;
}

function RecentWidget({ limit, displayMode }: { limit: number; displayMode: "card" | "list" }) {
  const { data, isLoading } = trpc.entries.list.useQuery({ limit });

  if (isLoading) return <div className="text-sm text-gray-400">Loading…</div>;

  const items = data?.items ?? [];
  if (items.length === 0) return <div className="text-sm text-gray-400">No entries yet.</div>;

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Recent</h3>
      <div className={displayMode === "card" ? "space-y-3" : "space-y-1"}>
        {items.map((entry) => (
          <EntryCard
            key={entry.id}
            content={entry.content}
            attribution={entry.attribution}
            kind={entry.kind}
            tags={entry.tags}
            isPublic={entry.isPublic}
          />
        ))}
      </div>
    </div>
  );
}

function DailyHighlightWidget({ filterTag }: { filterTag?: string }) {
  const { data } = trpc.entries.list.useQuery({ tag: filterTag, limit: 1 });
  const entry = data?.items[0];

  if (!entry) return <div className="text-sm text-gray-400">Add entries to see your daily highlight.</div>;

  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
        Today&apos;s Highlight
      </h3>
      <EntryCard
        content={entry.content}
        attribution={entry.attribution}
        kind={entry.kind}
        tags={entry.tags}
      />
    </div>
  );
}

function CollectionWidget({
  collectionId,
  displayMode,
}: {
  collectionId: string;
  displayMode: "card" | "list" | "masonry";
}) {
  const { data, isLoading } = trpc.collections.byId.useQuery({ id: collectionId });

  if (isLoading) return <div className="text-sm text-gray-400">Loading…</div>;
  if (!data) return <div className="text-sm text-gray-400">Collection not found.</div>;

  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
        {data.name}
      </h3>
      <div className={displayMode === "masonry" ? "columns-2 gap-3" : "space-y-3"}>
        {data.entries.map(({ entry }) => (
          <div key={entry.id} className={displayMode === "masonry" ? "break-inside-avoid mb-3" : ""}>
            <EntryCard
              content={entry.content}
              attribution={entry.attribution}
              kind={entry.kind}
              tags={entry.tags}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function TagCloudWidget() {
  const { data: tags } = trpc.entries.tags.useQuery();

  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Tags</h3>
      <div className="flex flex-wrap gap-2">
        {(tags ?? []).map((tag) => (
          <span
            key={tag}
            className="bg-parchment-100 text-parchment-800 px-3 py-1 rounded-full text-sm font-medium cursor-pointer hover:bg-parchment-200 transition-colors"
          >
            #{tag}
          </span>
        ))}
      </div>
    </div>
  );
}

export function WidgetRenderer({ widget }: WidgetRendererProps) {
  switch (widget.type) {
    case "recent":
      return <RecentWidget limit={widget.limit} displayMode={widget.displayMode} />;
    case "daily-highlight":
      return <DailyHighlightWidget filterTag={widget.filterTag} />;
    case "collection":
      return <CollectionWidget collectionId={widget.collectionId} displayMode={widget.displayMode} />;
    case "tag-cloud":
      return <TagCloudWidget />;
  }
}
