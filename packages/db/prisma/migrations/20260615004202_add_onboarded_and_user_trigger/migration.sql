-- AlterTable
ALTER TABLE "users" ADD COLUMN     "onboarded" BOOLEAN NOT NULL DEFAULT false;

-- Auto-provision a public.users profile row whenever a Supabase auth user is created.
-- The row is a placeholder (onboarded = false) with a guaranteed-unique username built
-- from the auth UUID; the app's onboarding step replaces it with the real username +
-- display name and flips onboarded to true. SECURITY DEFINER lets it bypass RLS, and
-- ON CONFLICT keeps it idempotent if a row already exists (e.g. created by the API).
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users ("id", "username", "displayName", "onboarded", "updatedAt")
  VALUES (
    NEW.id,
    'user_' || replace(NEW.id::text, '-', ''),
    coalesce(nullif(split_part(coalesce(NEW.email, ''), '@', 1), ''), 'New User'),
    false,
    now()
  )
  ON CONFLICT ("id") DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();
