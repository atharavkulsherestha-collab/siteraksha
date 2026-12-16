"use client";

import { useState } from "react";
import { ScoreGauge } from "@/components/ScoreGauge";
import { SeverityPill } from "@/components/SeverityPill";

type ComparisonMode = "unmonitored" | "protected";

export function ComparisonShowcase() {
  const [mode, setMode] = useState<ComparisonMode>("unmonitored");

  const isProtected = mode === "protected";

  return (
    <section className="border-b border-hairline bg-page py-16 sm:py-22">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#059669]">
              Why Automated Monitoring Matters
            </p>
            <h2 className="mt-1.5 font-heading text-2xl font-bold tracking-[-0.02em] text-primary sm:text-3xl">
              See the Difference Before a Customer Complains
            </h2>
          </div>

          {/* Interactive Comparison Toggle */}
          <div
            className="inline-flex rounded-xl border border-hairline bg-subtle p-1"
            role="tablist"
            aria-label="Website protection comparison"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isProtected}
              onClick={() => setMode("unmonitored")}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all duration-150 cursor-pointer ${
                !isProtected
                  ? "bg-surface text-[#DC2626] shadow-xs border border-hairline"
                  : "text-secondary hover:text-primary"
              }`}
            >
              Unmonitored Website
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isProtected}
              onClick={() => setMode("protected")}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all duration-150 cursor-pointer ${
                isProtected
                  ? "bg-surface text-[#059669] shadow-xs border border-hairline"
                  : "text-secondary hover:text-primary"
              }`}
            >
              Protected by SiteRaksha
            </button>
          </div>
        </div>

        {/* Comparison Card */}
        <div className="surface-card mt-8 overflow-hidden rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline bg-subtle/50 px-6 py-4">
            <div className="flex items-center gap-3">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  isProtected ? "bg-[#059669]" : "bg-[#DC2626]"
                }`}
              />
              <span className="font-heading text-base font-bold text-primary">
                {isProtected ? "Protected by SiteRaksha" : "Unmonitored Website"}
              </span>
            </div>
            <SeverityPill
              level={isProtected ? "PASSED" : "CRITICAL"}
              label={isProtected ? "WEEKLY SHIELD ACTIVE" : "SILENT FAILURES"}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-3 md:items-center">
            <div className="rounded-xl border border-hairline bg-subtle/40 p-5">
              <ScoreGauge
                score={isProtected ? 91 : 39}
                label="Mobile Health Score"
                sublabel={isProtected ? "Monitored every Monday" : "Unchecked for 6+ months"}
              />
            </div>

            <div className="md:col-span-2 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {isProtected ? (
                <>
                  <div className="rounded-xl border border-[#059669]/25 bg-[#059669]/5 p-4">
                    <p className="font-mono text-[11px] font-semibold uppercase text-[#059669]">
                      Monday Reports
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-primary">
                      Weekly Monday PDF Reports
                    </p>
                    <p className="mt-1 text-xs text-secondary">
                      Plain-English summary with screenshots delivered to your inbox.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#059669]/25 bg-[#059669]/5 p-4">
                    <p className="font-mono text-[11px] font-semibold uppercase text-[#059669]">
                      404 Watchdog
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-primary">
                      Instant Broken-Link Detection
                    </p>
                    <p className="mt-1 text-xs text-secondary">
                      Catches dead product or contact URLs before ad spend is wasted.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#059669]/25 bg-[#059669]/5 p-4">
                    <p className="font-mono text-[11px] font-semibold uppercase text-[#059669]">
                      Malware Shield
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-primary">
                      Immediate Spam &amp; Hack Alerts
                    </p>
                    <p className="mt-1 text-xs text-secondary">
                      Flags hidden casino or betting link injections immediately.
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="rounded-xl border border-[#DC2626]/25 bg-[#FEF2F2]/60 dark:bg-[#DC2626]/10 p-4">
                    <p className="font-mono text-[11px] font-semibold uppercase text-[#DC2626]">
                      39/100 Speed
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-primary">
                      Slow 4G Mobile Loading
                    </p>
                    <p className="mt-1 text-xs text-secondary">
                      Uncompressed banners cause mobile visitors to bounce in 4 seconds.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#DC2626]/25 bg-[#FEF2F2]/60 dark:bg-[#DC2626]/10 p-4">
                    <p className="font-mono text-[11px] font-semibold uppercase text-[#DC2626]">
                      404 Not Found
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-primary">
                      Silent Broken Pages
                    </p>
                    <p className="mt-1 text-xs text-secondary">
                      Customers clicking inquiry or pricing links hit dead 404 errors.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#DC2626]/25 bg-[#FEF2F2]/60 dark:bg-[#DC2626]/10 p-4">
                    <p className="font-mono text-[11px] font-semibold uppercase text-[#DC2626]">
                      High Risk
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-primary">
                      Hidden SEO Spam Injections
                    </p>
                    <p className="mt-1 text-xs text-secondary">
                      Casino spam in footer or sitemap silently tanks Google rankings.
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
