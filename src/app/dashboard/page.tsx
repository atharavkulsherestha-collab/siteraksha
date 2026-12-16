import { Suspense } from "react";
import { getCachedDashboardContext, isShieldActive, type ScanRecord } from "@/lib/supabase/profile";
import { OverviewClient } from "@/components/dashboard/OverviewClient";

export default async function DashboardOverviewPage() {
  const { supabase, user, profile } = await getCachedDashboardContext();
  if (!user || !profile) return null;

  const { data: scansData } = await supabase
    .from("scans")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const scans = (scansData ?? []) as ScanRecord[];
  const uniqueDomains = new Set(scans.map((s) => s.domain.toLowerCase()));
  const latestScan = scans[0] ?? null;

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl rounded-xl border border-hairline bg-surface p-6 text-sm text-secondary">
          Loading dashboard...
        </div>
      }
    >
      <OverviewClient
        userEmail={profile.email || user.email || ""}
        initialTrialsUsed={profile.free_trials_used}
        isActiveShield={isShieldActive(profile)}
        initialLatestHealth={latestScan?.overall_health ?? null}
        monitoredSitesCount={uniqueDomains.size}
        initialLatestReport={latestScan?.report_json ?? null}
      />
    </Suspense>
  );
}
