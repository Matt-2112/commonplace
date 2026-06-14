"use client";

import { type Metadata } from "next";
import { trpc } from "@/lib/trpc/client";
import { Avatar } from "@commonplace/ui";
import Link from "next/link";

export default function ExplorePage() {
  const { data, isLoading } = trpc.users.publicList.useQuery({ limit: 20 });
  const users = data?.items ?? [];

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-serif font-bold text-gray-900 mb-6">Explore</h1>

      {isLoading && <div className="text-gray-400">Loading…</div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {users.map((user) => (
          <Link
            key={user.id}
            href={`/u/${user.username}`}
            className="bg-white border border-gray-200 rounded-xl p-4 hover:border-brand-300 hover:shadow-sm transition-all flex gap-3"
          >
            <Avatar name={user.displayName} url={user.avatarUrl} size="md" />
            <div className="min-w-0">
              <p className="font-semibold text-gray-900 truncate">{user.displayName}</p>
              <p className="text-sm text-gray-500">@{user.username}</p>
              {user.bio && <p className="text-sm text-gray-600 mt-1 line-clamp-2">{user.bio}</p>}
              <p className="text-xs text-gray-400 mt-1">
                {user._count.entries} entries · {user._count.followers} followers
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
