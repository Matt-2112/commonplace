"use client";

import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc/client";

function UsernameSection({ currentUsername }: { currentUsername: string }) {
  const utils = trpc.useUtils();
  const [username, setUsername] = useState(currentUsername);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const isUnchanged = username === currentUsername;
  const isValid = /^[a-z0-9_-]{3,30}$/.test(username);

  const { data: usernameCheck } = trpc.users.checkUsername.useQuery(
    { username },
    { enabled: isValid && !isUnchanged },
  );
  // Unchanged = implicitly available (it's already yours).
  const available = isUnchanged ? true : isValid ? usernameCheck?.available : undefined;

  const claimUsername = trpc.users.claimUsername.useMutation({
    onSuccess: () => {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      void utils.users.me.invalidate();
    },
    onError: (e) => setError(e.message),
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    claimUsername.mutate({ username });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <label className="text-sm font-medium text-gray-700" htmlFor="username">
        Username
      </label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <span className="absolute left-3 top-3 text-gray-400">@</span>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value.toLowerCase());
              setError(null);
            }}
            required
            minLength={3}
            maxLength={30}
            pattern="[a-z0-9_-]+"
            className={`w-full border rounded-xl pl-7 pr-10 py-3 text-base focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent ${
              available === false ? "border-red-400" : "border-gray-300"
            }`}
          />
          {!isUnchanged && available !== undefined && (
            <span className="absolute right-3 top-3 text-lg">{available ? "✓" : "✗"}</span>
          )}
        </div>
        <button
          type="submit"
          disabled={
            isUnchanged || !isValid || available === false || claimUsername.isPending
          }
          className="bg-brand-600 text-white px-5 rounded-xl font-semibold hover:bg-brand-700 transition-colors disabled:opacity-50 whitespace-nowrap"
        >
          {saved ? "Saved!" : claimUsername.isPending ? "Saving…" : "Change"}
        </button>
      </div>
      {available === false && !error && (
        <p className="text-sm text-red-600">Username is taken</p>
      )}
      {username.length >= 3 && !isValid && (
        <p className="text-sm text-red-600">
          Only lowercase letters, numbers, underscores, and hyphens.
        </p>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  );
}

export default function SettingsPage() {
  const utils = trpc.useUtils();
  const { data: me } = trpc.users.me.useQuery();
  const updateProfile = trpc.users.updateProfile.useMutation({
    onSuccess: () => void utils.users.me.invalidate(),
  });

  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (me) {
      setDisplayName(me.displayName);
      setBio(me.bio ?? "");
      setIsPublic(me.isPublic);
    }
  }, [me]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateProfile.mutate(
      { displayName, bio: bio || undefined, isPublic },
      { onSuccess: () => { setSaved(true); setTimeout(() => setSaved(false), 2000); } },
    );
  }

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h1 className="text-2xl font-serif font-bold text-gray-900 mb-6">Settings</h1>

      {me && (
        <div className="mb-8 pb-8 border-b border-gray-100">
          <UsernameSection currentUsername={me.username} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Display name</label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
            className="w-full border border-gray-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Bio</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            maxLength={500}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 text-base resize-none focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
          />
        </div>

        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
            className="mt-0.5 w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
          />
          <span className="text-sm text-gray-700">
            <strong className="font-medium text-gray-900">Public profile</strong>
            <br />
            Allow others to find you on Explore and view your public entries at{" "}
            {me?.username ? (
              <code className="text-brand-600 text-xs">commonplace.app/u/{me.username}</code>
            ) : (
              "your profile URL"
            )}
          </span>
        </label>

        <button
          type="submit"
          disabled={updateProfile.isPending}
          className="bg-brand-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-brand-700 transition-colors disabled:opacity-50"
        >
          {saved ? "Saved!" : updateProfile.isPending ? "Saving…" : "Save changes"}
        </button>
      </form>
    </div>
  );
}
