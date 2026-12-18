import { cache } from "react";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type { AuditResponse } from "@/types/audit";

export interface UserProfile {
  id: string;
  email: string;
  free_trials_used: number;
  plan_status: "free_trial" | "pending_verification" | "active_shield";
  plan_expires_at: string | null;
  utr_reference: string | null;
  promo_code?: string | null;
  monitored_domain: string | null;
  weekly_email_alerts: boolean;
  marketing_opt_in: boolean;
  unsubscribed_at: string | null;
  created_at: string;
}

export interface ScanRecord {
  id: string;
  user_id: string;
  domain: string;
  overall_health: "Healthy" | "Needs Attention" | "Critical";
  mobile_score: number | null;
  desktop_score: number | null;
  report_json: AuditResponse;
  is_free_trial: boolean;
  created_at: string;
}

export async function ensureUserProfile(
  supabase: SupabaseClient,
  user: User
): Promise<UserProfile> {
  const { data: existing, error: selectError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (existing && !selectError) {
    return existing as UserProfile;
  }

  const { data: created, error: insertError } = await supabase
    .from("profiles")
    .upsert(
      {
        id: user.id,
        email: user.email ?? "",
        marketing_opt_in: true,
      },
      { onConflict: "id" }
    )
    .select("*")
    .single();

  if (insertError || !created) {
    throw new Error(insertError?.message || "Unable to initialize user profile.");
  }

  return created as UserProfile;
}

export const getCachedDashboardContext = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { supabase, user: null, profile: null };
  }

  const profile = await ensureUserProfile(supabase, user);
  return { supabase, user, profile };
});

export function isShieldActive(profile: UserProfile): boolean {
  if (profile.plan_status !== "active_shield") return false;
  if (!profile.plan_expires_at) return true;
  return new Date(profile.plan_expires_at).getTime() > Date.now();
}
