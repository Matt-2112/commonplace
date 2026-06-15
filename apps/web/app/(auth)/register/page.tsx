"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { trpc } from "@/lib/trpc/client";

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { data: usernameCheck } = trpc.users.checkUsername.useQuery(
    { username },
    { enabled: username.length >= 3 },
  );

  const registerProfile = trpc.users.register.useMutation();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { data, error: signUpError } = await supabase.auth.signUp({ email, password });

    if (signUpError || !data.user) {
      setError(signUpError?.message ?? "Registration failed");
      setLoading(false);
      return;
    }

    // signUp only creates the Supabase auth row. We still need a matching
    // Prisma User row (with username + displayName) before any entries can be
    // created. This requires an active session, which we only have when email
    // confirmation is disabled.
    if (!data.session) {
      setError("Check your email to confirm your account, then sign in to finish setting up your profile.");
      setLoading(false);
      return;
    }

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

  const usernameAvailable = username.length >= 3 ? usernameCheck?.available : undefined;

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-serif font-bold text-gray-900">Start your book</h1>
          <p className="mt-2 text-gray-500">Create your commonplace account</p>
        </div>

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

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
            />
          </div>

          <button
            type="submit"
            disabled={loading || usernameAvailable === false}
            className="w-full bg-brand-600 text-white py-3 rounded-xl font-semibold hover:bg-brand-700 transition-colors disabled:opacity-50"
          >
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link href="/login" className="text-brand-600 font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
