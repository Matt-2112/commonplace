"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";

export function OnboardingForm({ suggestedName }: { suggestedName: string }) {
  const router = useRouter();

  const [displayName, setDisplayName] = useState(suggestedName);
  const [username, setUsername] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { data: usernameCheck } = trpc.users.checkUsername.useQuery(
    { username },
    { enabled: username.length >= 3 },
  );
  const registerProfile = trpc.users.register.useMutation();

  const usernameAvailable = username.length >= 3 ? usernameCheck?.available : undefined;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await registerProfile.mutateAsync({ username, displayName });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create your profile");
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="space-y-1">
        <label className="text-sm font-medium text-gray-700" htmlFor="displayName">
          Display name
        </label>
        <input
          id="displayName"
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          required
          className="w-full border border-gray-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
        />
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-gray-700" htmlFor="username">
          Username
        </label>
        <div className="relative">
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase())}
            required
            minLength={3}
            maxLength={30}
            pattern="[a-z0-9_-]+"
            className={`w-full border rounded-xl px-4 py-3 text-base pr-10 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent ${
              usernameAvailable === false ? "border-red-400" : "border-gray-300"
            }`}
          />
          {usernameAvailable !== undefined && (
            <span className="absolute right-3 top-3.5 text-lg">
              {usernameAvailable ? "✓" : "✗"}
            </span>
          )}
        </div>
        {usernameAvailable === false && (
          <p className="text-sm text-red-600">Username is taken</p>
        )}
      </div>

      <button
        type="submit"
        disabled={loading || usernameAvailable === false}
        className="w-full bg-brand-600 text-white py-3 rounded-xl font-semibold hover:bg-brand-700 transition-colors disabled:opacity-50"
      >
        {loading ? "Finishing…" : "Continue"}
      </button>
    </form>
  );
}
