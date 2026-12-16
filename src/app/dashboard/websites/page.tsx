import Link from "next/link";
import { getCachedDashboardContext, isShieldActive, type ScanRecord } from "@/lib/supabase/profile";

export default async function MonitoredWebsitesPage() {
  const { supabase, user, profile } = await getCachedDashboardContext();
  if (!user || !profile) return null;

  const shieldActive = isShieldActive(profile);

  const { data: scansData } = await supabase
    .from("scans")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(100);

  const scans = (scansData ?? []) as ScanRecord[];

  // Group latest scan per domain
  const domainMap = new Map<string, ScanRecord>();
  for (const scan of scans) {
    const key = scan.domain.toLowerCase();
    if (!domainMap.has(key)) {
      domainMap.set(key, scan);
    }
  }
  const websites = Array.from(domainMap.values());

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">
            Monitored Websites
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-[#18181B]">
            Your Registered Websites &amp; Weekly Schedule
          </h1>
        </div>
        <Link
          href="/dashboard"
          className="rounded-lg bg-[#15803D] px-4 py-2 text-xs font-semibold text-[#FDFCFB] hover:bg-[#166534]"
        >
          Scan Another Website
        </Link>
      </div>

      {/* Scan Frequency Info */}
      <div className="surface-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-base font-bold text-[#18181B]">
              Weekly Monday Scan Schedule
            </h2>
            <p className="mt-1 text-sm text-[#52525B]">
              {shieldActive
                ? "Active: Your primary website is automatically audited every Monday at 07:00 AM IST with instant email PDF delivery."
                : "Free Trial Mode: Automated Monday scans are paused until you activate Weekly Shield (₹149 for first 2 months)."}
            </p>
          </div>
          {!shieldActive && (
            <Link
              href="/dashboard/billing"
              className="rounded-lg border border-[#059669] bg-[#ECFDF5] px-4 py-2 text-xs font-semibold text-[#065F46] hover:bg-[#059669] hover:text-[#FDFCFB]"
            >
              Enable Weekly Scans
            </Link>
          )}
        </div>
      </div>

      {websites.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center">
          <p className="font-heading text-base font-semibold text-[#18181B]">
            No websites registered yet
          </p>
          <p className="mt-1 text-sm text-[#52525B]">
            Run your first audit from the Overview page to register your website here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {websites.map((site) => (
            <div
              key={site.domain}
              className="surface-card-hover flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-heading text-lg font-bold text-[#18181B]">{site.domain}</h3>
                  <span className="rounded-md border border-[#E4E4E7] bg-[#F8F7F4] px-2.5 py-0.5 text-xs font-semibold text-[#52525B]">
                    {shieldActive ? "Weekly Monday" : "Manual Only"}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#52525B]">
                  Latest Health:{" "}
                  <strong className="text-[#18181B]">{site.overall_health}</strong> | Mobile
                  Speed: {site.mobile_score !== null ? `${site.mobile_score}/100` : "N/A"}
                </p>
                <p className="mt-1 text-xs text-[#71717A]">
                  Last scanned:{" "}
                  {new Date(site.created_at).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
              <div className="mt-4 flex items-center gap-3 border-t border-[#E4E4E7] pt-4">
                <Link
                  href={`/dashboard?scanUrl=${encodeURIComponent(site.domain)}`}
                  className="rounded-lg bg-[#059669] px-3.5 py-1.5 text-xs font-semibold text-[#FDFCFB] hover:bg-[#065F46]"
                >
                  Re-scan Now
                </Link>
                <Link
                  href="/dashboard/audits"
                  className="rounded-lg border border-[#E4E4E7] bg-[#F8F7F4] px-3.5 py-1.5 text-xs font-semibold text-[#18181B]"
                >
                  View Reports
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
