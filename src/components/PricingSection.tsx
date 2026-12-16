"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { UpgradeModal } from "@/components/UpgradeModal";
import { SpotlightCard } from "@/components/SpotlightCard";

function CheckIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="mt-0.5 shrink-0 text-[#059669]"
    >
      <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M5.2 8.2L7.1 10.1L10.9 6.1"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const freeTrialFeatures = [
  "2 Free Full Website Audits (limit 2 per account and domain)",
  "On-Screen Diagnostic Report Only (No PDF Download)",
  "Mobile & Desktop Speed Check",
  "404 & Spam Detection",
];

const weeklyShieldFeatures = [
  "Automated Weekly Monday Scans",
  "Weekly Email with Attached PDF Report",
  "PDF Includes Exact Error URLs & Screenshots",
  "Instant Hack & Downtime Alert (1 Website)",
];

const bugFixPackFeatures = [
  "2 Website Bug or Malware Fixes",
  "Broken 404 & Redirect Repairs",
  "Mobile Overflow & Speed Fixes",
  "Direct Engineer Resolution",
];

export function PricingSection() {
  const router = useRouter();
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      setIsLoggedIn(Boolean(data.session?.user));
    });
  }, []);

  const handleStartFreeAudit = () => {
    const input = document.getElementById("audit-url-input") as HTMLInputElement | null;
    if (input) {
      input.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => input.focus(), 350);
    } else {
      router.push("/");
    }
  };

  const handleUpgradeClick = async () => {
    if (isLoggedIn === true) {
      setUpgradeOpen(true);
      return;
    }
    if (isLoggedIn === false) {
      router.push(`/login?next=${encodeURIComponent("/dashboard/billing?upgrade=true")}`);
      return;
    }
    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      router.push(`/login?next=${encodeURIComponent("/dashboard/billing?upgrade=true")}`);
      return;
    }

    setUpgradeOpen(true);
  };

  return (
    <section id="pricing" className="border-b border-hairline bg-page py-16 sm:py-22">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#059669]">
            Transparent Pricing
          </p>
          <h2 className="mt-1.5 font-heading text-2xl font-bold tracking-[-0.02em] text-primary sm:text-3xl">
            Simple Plans in INR. No Hidden Fees.
          </h2>
          <p className="mt-2.5 text-sm text-secondary sm:text-base">
            Start with 2 free on-screen audits. Upgrade to Weekly Shield for automated Monday PDF
            reports with screenshots.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Tier 1: Free Trial */}
          <SpotlightCard className="rounded-2xl p-6 sm:p-7">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading text-xl font-bold text-primary">Free Trial</h3>
                <span className="rounded-full border border-hairline bg-subtle px-3 py-1 font-mono text-[11px] font-semibold text-secondary">
                  ON-SCREEN ONLY
                </span>
              </div>

              <div className="mt-5 flex items-baseline gap-2">
                <span className="font-heading text-4xl font-bold tabular-nums text-primary">
                  ₹0
                </span>
                <span className="text-sm text-secondary">one-time trial</span>
              </div>

              <p className="mt-2 text-xs text-secondary">
                View your full audit report on screen before upgrading.
              </p>

              <ul className="mt-6 space-y-3 border-t border-hairline pt-6">
                {freeTrialFeatures.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm text-primary">
                    <CheckIcon />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={handleStartFreeAudit}
              className="mt-8 w-full rounded-xl border border-hairline bg-subtle px-5 py-3 text-sm font-semibold text-primary transition-all duration-150 hover:bg-[#09090B] hover:text-[#FAFAFA] dark:hover:bg-[#FAFAFA] dark:hover:text-[#09090B] cursor-pointer"
            >
              Start Free Audit
            </button>
          </SpotlightCard>

          {/* Tier 2: Weekly Shield */}
          <SpotlightCard className="rounded-2xl border-[#059669] p-6 sm:p-7">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading text-xl font-bold text-primary">Weekly Shield</h3>
                <span className="rounded-full bg-[#059669] px-3 py-1 font-mono text-[11px] font-semibold text-[#FFFFFF]">
                  INTRO OFFER
                </span>
              </div>

              <div className="mt-5 flex flex-wrap items-baseline gap-2">
                <span className="font-heading text-4xl font-bold tabular-nums text-primary">
                  ₹149
                </span>
                <span className="text-sm font-medium text-secondary">for first 2 months</span>
              </div>

              <p className="mt-2 text-xs font-medium text-[#059669]">
                Auto-renews at ₹299/month thereafter. Cancel anytime before renewal.
              </p>

              <ul className="mt-6 space-y-3 border-t border-hairline pt-6">
                {weeklyShieldFeatures.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm text-primary">
                    <CheckIcon />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={handleUpgradeClick}
              className="mt-8 w-full rounded-xl bg-[#059669] px-5 py-3 text-sm font-semibold text-[#FFFFFF] shadow-xs transition-all duration-150 hover:bg-[#065F46] cursor-pointer"
            >
              Upgrade to Weekly Shield (₹149 for 2 months, then ₹299/mo)
            </button>
          </SpotlightCard>

          {/* Tier 3: Bug Fix Pack (Coming Soon) */}
          <div className="surface-card flex flex-col justify-between rounded-2xl p-6 sm:p-7 opacity-95">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading text-xl font-bold text-primary">Bug Fix Pack</h3>
                <span className="rounded-full border border-[#D97706]/40 bg-[#FFFBEB] dark:bg-[#D97706]/15 px-3 py-1 font-mono text-[11px] font-semibold text-[#B45309] dark:text-[#FCD34D]">
                  COMING SOON
                </span>
              </div>

              <div className="mt-5 flex flex-wrap items-baseline gap-2">
                <span className="font-heading text-4xl font-bold tabular-nums text-primary">
                  ₹499
                </span>
                <span className="text-sm font-medium text-secondary">for 2 Website Bug Fixes</span>
              </div>

              <p className="mt-2 text-xs text-secondary">
                Waitlist: Our team will soon offer direct bug and malware fixes.
              </p>

              <ul className="mt-6 space-y-3 border-t border-hairline pt-6">
                {bugFixPackFeatures.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm text-secondary">
                    <CheckIcon />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 space-y-2">
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="w-full rounded-xl border border-hairline bg-subtle px-5 py-3 text-sm font-semibold text-secondary opacity-70 cursor-not-allowed"
              >
                Coming Soon
              </button>
              <p className="text-center font-mono text-[11px] text-secondary">
                Notify Me: creatorbridge17@gmail.com
              </p>
            </div>
          </div>
        </div>
      </div>

      <UpgradeModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        redirectAfterLogin="/dashboard/billing?upgrade=true"
      />
    </section>
  );
}
