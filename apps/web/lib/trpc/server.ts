import "server-only";
import { createCallerFactory, appRouter } from "@commonplace/api";
import { db } from "@commonplace/db";
import { createClient } from "@/lib/supabase/server";
import { cache } from "react";

const createCaller = createCallerFactory(appRouter);

export const createServerCaller = cache(async () => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return createCaller({
    db,
    user: user ? { id: user.id, email: user.email ?? "" } : null,
  });
});
