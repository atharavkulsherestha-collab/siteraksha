import { getCachedDashboardContext, isShieldActive, type ScanRecord } from "@/lib/supabase/profile";
import { AuditsTableClient } from "@/components/dashboard/AuditsTableClient";

export default async function AuditsHistoryPage() {
  const { supabase, user, profile } = await getCachedDashboardContext();
  if (!user || !profile) return null;

  const { data: scansData } = await supabase
    .from("scans")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <AuditsTableClient
      scans={(scansData ?? []) as ScanRecord[]}
      isActiveShield={isShieldActive(profile)}
    />
  );
}
