import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/config";

export const ADMIN_EMAIL = "creatorbridge17@gmail.com";

export function getAdminAlertEmail(): string {
  return process.env.ADMIN_ALERT_EMAIL?.trim() || "atharavkulsherestha@gmail.com";
}

export function createAdminClient() {
  const { url } = getSupabaseEnv();
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!serviceKey) {
    throw new Error("Missing Supabase key for admin client.");
  }

  return createSupabaseAdmin(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function requireAdminApiAuth() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { ok: false as const, status: 401 as const, error: "Authentication required." };
  }

  if (user.email?.toLowerCase() !== ADMIN_EMAIL) {
    return { ok: false as const, status: 403 as const, error: "Forbidden: Admin access only." };
  }

  return { ok: true as const, user };
}
