import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { db } from "@commonplace/db";

async function SignOutButton() {
  return (
    <form action="/api/auth/signout" method="POST">
      <button type="submit" className="text-sm text-gray-500 hover:text-gray-700">
        Sign out
      </button>
    </form>
  );
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // A DB trigger seeds a placeholder User row on signup, but the user still
  // needs to choose a real username + display name. Until they do (onboarded =
  // true) send them to onboarding. A missing row at all (legacy accounts) also
  // routes there. Without a completed profile, ownership queries surface a
  // placeholder username and the experience is broken.
  const profile = await db.user.findUnique({
    where: { id: user.id },
    select: { onboarded: true },
  });
  if (!profile?.onboarded) redirect("/onboarding");

  return (
    <div className="min-h-screen flex">
      <nav className="w-64 bg-white border-r border-gray-200 flex flex-col p-4 gap-1 shrink-0">
        <Link href="/" className="text-xl font-serif font-bold text-brand-700 mb-4 px-2">
          Commonplace
        </Link>
        <Link
          href="/dashboard"
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-700 hover:bg-parchment-50 hover:text-gray-900 transition-colors"
        >
          Dashboard
        </Link>
        <Link
          href="/feed"
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-700 hover:bg-parchment-50 hover:text-gray-900 transition-colors"
        >
          Feed
        </Link>
        <Link
          href="/explore"
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-700 hover:bg-parchment-50 hover:text-gray-900 transition-colors"
        >
          Explore
        </Link>
        <div className="mt-auto border-t border-gray-100 pt-3">
          <Link
            href="/settings"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-700 hover:bg-parchment-50 transition-colors text-sm"
          >
            Settings
          </Link>
          <SignOutButton />
        </div>
      </nav>
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
