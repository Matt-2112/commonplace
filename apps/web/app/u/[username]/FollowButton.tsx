"use client";

import { trpc } from "@/lib/trpc/client";

export function FollowButton({ userId }: { userId: string }) {
  const utils = trpc.useUtils();
  const { data } = trpc.social.isFollowing.useQuery({ userId });
  const follow = trpc.social.follow.useMutation({
    onSuccess: () => void utils.social.isFollowing.invalidate({ userId }),
  });
  const unfollow = trpc.social.unfollow.useMutation({
    onSuccess: () => void utils.social.isFollowing.invalidate({ userId }),
  });

  const isFollowing = data?.following ?? false;

  return (
    <button
      onClick={() => isFollowing ? unfollow.mutate({ userId }) : follow.mutate({ userId })}
      disabled={follow.isPending || unfollow.isPending}
      className={`px-4 py-2 rounded-xl font-medium text-sm transition-colors disabled:opacity-50 ${
        isFollowing
          ? "border border-gray-300 text-gray-700 hover:bg-gray-50"
          : "bg-brand-600 text-white hover:bg-brand-700"
      }`}
    >
      {isFollowing ? "Following" : "Follow"}
    </button>
  );
}
