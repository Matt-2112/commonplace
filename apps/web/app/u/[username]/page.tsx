import { type Metadata } from "next";
import { notFound } from "next/navigation";
import { createServerCaller } from "@/lib/trpc/server";
import { Avatar } from "@commonplace/ui";
import { EntryCard } from "@commonplace/ui";
import { FollowButton } from "./FollowButton";

interface Props {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  return { title: `@${username}` };
}

export default async function PublicProfilePage({ params }: Props) {
  const { username } = await params;
  const caller = await createServerCaller();

  let user;
  try {
    user = await caller.users.byUsername({ username });
  } catch {
    notFound();
  }

  const { items: entries } = await caller.entries.publicByUser({ username, limit: 20 });

  return (
    <div className="min-h-screen bg-parchment-50">
      <div className="max-w-2xl mx-auto px-4 py-12 space-y-8">
        <div className="flex items-start gap-4">
          <Avatar name={user.displayName} url={user.avatarUrl} size="xl" />
          <div className="flex-1">
            <h1 className="text-2xl font-serif font-bold text-gray-900">{user.displayName}</h1>
            <p className="text-gray-500 mt-0.5">@{user.username}</p>
            {user.bio && <p className="text-gray-700 mt-2">{user.bio}</p>}
            <div className="flex gap-4 mt-3 text-sm text-gray-500">
              <span><strong className="text-gray-900">{user._count.followers}</strong> followers</span>
              <span><strong className="text-gray-900">{user._count.following}</strong> following</span>
            </div>
          </div>
          <FollowButton userId={user.id} />
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Public entries {entries.length > 0 && <span className="text-gray-400 font-normal">({entries.length})</span>}
          </h2>

          {entries.length === 0 ? (
            <p className="text-gray-400">No public entries yet.</p>
          ) : (
            entries.map((entry) => (
              <EntryCard
                key={entry.id}
                content={entry.content}
                attribution={entry.attribution}
                kind={entry.kind}
                tags={entry.tags}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
