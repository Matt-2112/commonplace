import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { db } from "@commonplace/db";
import { OnboardingForm } from "./OnboardingForm";

export default async function OnboardingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const profile = await db.user.findUnique({
    where: { id: user.id },
    select: { onboarded: true },
  });
  if (profile?.onboarded) redirect("/dashboard");

  const suggestedName = user.email?.split("@")[0] ?? "";

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-serif font-bold text-gray-900">Finish setting up</h1>
          <p className="mt-2 text-gray-500">Pick a username to complete your account</p>
        </div>
        <OnboardingForm suggestedName={suggestedName} />
      </div>
    </div>
  );
}
