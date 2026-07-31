import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

/**
 * Fetches the logged-in user's profile and checks whether they can access a
 * given module. Redirects to /login if not signed in. Returns the profile
 * plus a `hasAccess` flag so pages can render a friendly "no access"
 * message instead of a raw error.
 */
export async function requireModule(moduleKey: keyof Profile) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single<Profile>();

  const hasAccess = Boolean(
    profile?.role === "admin" || profile?.[moduleKey]
  );

  return { user, profile, hasAccess };
}
