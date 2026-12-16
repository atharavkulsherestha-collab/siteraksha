import { getCachedDashboardContext, isShieldActive } from "@/lib/supabase/profile";
import { BillingUpgradeButton } from "@/components/dashboard/BillingUpgradeButton";

export default async function BillingPage() {
  const profile = await getCachedDashboardContext().then((ctx) => ctx.profile);
  if (!profile) return null;

  const shieldActive = isShieldActive(profile);
  const isPendingVerification = profile.plan_status === "pending_verification";
  const trialsUsed = Math.min(2, profile.free_trials_used);
  const progressPct = Math.round((trialsUsed / 2) * 100);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#059669]">
          Plans &amp; Billing
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-primary">
          Subscription &amp; Free Trial Usage
        </h1>
      </div>

      {/* Current Plan & Usage Card */}
      <div className="surface-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-secondary">
              Current Plan
            </span>
            <h2 className="mt-1 font-heading text-xl font-bold text-primary">
              {shieldActive
                ? "Weekly Shield (Active)"
                : isPendingVerification
                ? "Weekly Shield (Pending Verification)"
                : "Free Trial Plan (₹0)"}
            </h2>
          </div>
          <span
            className={`rounded-full border px-3 py-1 font-mono text-xs font-semibold ${
              shieldActive
                ? "border-[#059669]/30 bg-[#ECFDF5] text-[#065F46] dark:bg-[#059669]/15 dark:text-[#6EE7B7]"
                : isPendingVerification
                ? "border-[#D97706]/30 bg-[#FFFBEB] text-[#B45309] dark:bg-[#D97706]/15 dark:text-[#FCD34D]"
                : "border-hairline bg-subtle text-secondary"
            }`}
          >
            {shieldActive
              ? "ACTIVE SHIELD"
              : isPendingVerification
              ? "PENDING VERIFICATION"
              : `${2 - trialsUsed} OF 2 FREE AUDITS LEFT`}
          </span>
        </div>

        {isPendingVerification && (
          <div className="mt-4 rounded-xl border border-[#D97706]/30 bg-[#FFFBEB] dark:bg-[#D97706]/10 p-4 text-xs text-[#B45309] dark:text-[#FCD34D]">
            Your UPI payment reference{" "}
            <strong className="font-mono">{profile.utr_reference || "submitted"}</strong> for{" "}
            <strong className="font-mono">{profile.monitored_domain || "your website"}</strong> is
            under review. Weekly Shield will activate once verified.
          </div>
        )}

        {!shieldActive && (
          <div className="mt-5">
            <div className="flex items-center justify-between text-xs font-medium text-secondary">
              <span>Free Trial Audits Used (On-Screen Reports Only)</span>
              <span className="font-mono tabular-nums font-semibold text-primary">
                {trialsUsed} / 2 audits
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-subtle">
              <div
                className="h-full rounded-full bg-[#059669] transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-secondary">
              Free trial reports are viewable on screen only. Upgrade to Weekly Shield to download
              PDF reports with screenshots and receive weekly Monday emails.
            </p>
          </div>
        )}
      </div>

      {/* Weekly Shield Upgrade Card */}
      <div className="surface-card rounded-2xl border-[#059669] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-block rounded-full bg-[#059669] px-3 py-0.5 font-mono text-[11px] font-semibold text-[#FFFFFF]">
              INTRO OFFER
            </span>
            <h2 className="mt-2 font-heading text-2xl font-bold text-primary">
              Weekly Shield Plan
            </h2>
            <p className="mt-1 text-sm text-secondary">
              Automated weekly Monday scans, attached PDF email reports with error URLs &amp;
              screenshots, and instant hack alerts for 1 website.
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="font-heading text-3xl font-bold tabular-nums text-primary">₹149</p>
            <p className="text-xs font-medium text-secondary">for first 2 months</p>
            <p className="mt-0.5 text-xs font-semibold text-[#059669]">
              Auto-renews at ₹299/month thereafter
            </p>
          </div>
        </div>

        <ul className="mt-5 grid grid-cols-1 gap-2.5 border-t border-hairline pt-5 text-sm text-primary sm:grid-cols-2">
          <li>Automated Weekly Monday Scans</li>
          <li>Weekly Email with Attached PDF Report</li>
          <li>PDF Includes Exact Error URLs &amp; Screenshots</li>
          <li>Covers 1 Website (Cancel Anytime)</li>
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {shieldActive ? (
            <span className="rounded-lg border border-[#059669]/30 bg-[#ECFDF5] dark:bg-[#059669]/15 px-4 py-2.5 text-sm font-semibold text-[#065F46] dark:text-[#6EE7B7]">
              You are already subscribed to Weekly Shield
            </span>
          ) : (
            <BillingUpgradeButton />
          )}
        </div>
      </div>

      {/* Bug Fix Pack (Coming Soon) */}
      <div className="surface-card rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-block rounded-full border border-[#D97706]/40 bg-[#FFFBEB] dark:bg-[#D97706]/15 px-3 py-0.5 font-mono text-[11px] font-semibold text-[#B45309] dark:text-[#FCD34D]">
              COMING SOON
            </span>
            <h2 className="mt-2 font-heading text-xl font-bold text-primary">
              Bug Fix Pack (2 Website Bug Fixes)
            </h2>
            <p className="mt-1 text-sm text-secondary">
              Waitlist: Our engineering team will soon offer direct 404, speed, and malware fixes
              for your website.
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="font-heading text-3xl font-bold tabular-nums text-primary">₹499</p>
            <p className="text-xs text-secondary">per 2 bug fixes</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-hairline pt-4">
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="rounded-xl border border-hairline bg-subtle px-5 py-2.5 text-xs font-semibold text-secondary opacity-70 cursor-not-allowed"
          >
            Coming Soon
          </button>
          <span className="font-mono text-xs text-secondary">
            Notify Me: creatorbridge17@gmail.com
          </span>
        </div>
      </div>
    </div>
  );
}
