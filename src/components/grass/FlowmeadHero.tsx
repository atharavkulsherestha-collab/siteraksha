"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { AuditResponse } from "@/types/audit";
import { createClient } from "@/lib/supabase/client";
import { downloadAuditPdf } from "@/lib/audit/pdfReport";
import { ScoreGauge } from "@/components/ScoreGauge";
import { SeverityPill } from "@/components/SeverityPill";
import { TiltingDashboardPreview } from "@/components/grass/TiltingDashboardPreview";
import { WebGLGrassHills } from "@/components/grass/WebGLGrassHills";

const MARQUEE_ITEMS = [
  "404 Link Radar",
  "Casino Spam Shield",
  "Mobile Speed 92/100",
  "Weekly Monday PDF",
  "Checkout Flow QA",
  "Core Web Vitals",
];

const PROGRESS_STEPS = [
  "Connecting to target host...",
  "Scanning mobile layout & 404 links...",
  "Running Lighthouse speed & AI analysis...",
];

export function FlowmeadHero() {
  const router = useRouter();
  const [urlInput, setUrlInput] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [upgradePrompt, setUpgradePrompt] = useState<string | null>(null);
  const [liveReport, setLiveReport] = useState<AuditResponse | null>(null);

  useEffect(() => {
    if (!isScanning) return;
    const t1 = setTimeout(() => setStepIndex(1), 2000);
    const t2 = setTimeout(() => setStepIndex(2), 4800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [isScanning]);

  const validateInput = (raw: string): string | null => {
    const trimmed = raw.trim();
    if (!trimmed) {
      setErrorMsg("Please enter your website URL to run a free audit.");
      return null;
    }
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      const parsed = new URL(candidate);
      if (!parsed.hostname || !parsed.hostname.includes(".")) {
        setErrorMsg("Please enter a valid domain name (e.g., https://myshop.in).");
        return null;
      }
      return trimmed;
    } catch {
      setErrorMsg("Please enter a valid website URL (e.g., https://myshop.in).");
      return null;
    }
  };

  const handleAuditSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setUpgradePrompt(null);

    const validInput = validateInput(urlInput);
    if (!validInput) return;

    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      const nextTarget = `/dashboard?scanUrl=${encodeURIComponent(validInput)}`;
      router.push(`/login?next=${encodeURIComponent(nextTarget)}`);
      return;
    }

    setStepIndex(0);
    setIsScanning(true);
    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: validInput }),
      });

      const data = await res.json();
      if (res.status === 401) {
        const nextTarget = `/dashboard?scanUrl=${encodeURIComponent(validInput)}`;
        router.push(`/login?next=${encodeURIComponent(nextTarget)}`);
        return;
      }

      if (
        res.status === 403 &&
        (data?.code === "TRIAL_LIMIT_REACHED" || data?.code === "DOMAIN_LIMIT_REACHED")
      ) {
        setUpgradePrompt(data.error);
        return;
      }

      if (!res.ok) {
        setErrorMsg(data?.error || "Unable to audit this website right now. Please try again.");
        return;
      }

      setLiveReport(data as AuditResponse);
    } catch {
      setErrorMsg("Network error while running the audit. Please check your connection and retry.");
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <section
      className="relative overflow-hidden pt-16 text-white sm:pt-24"
      style={{
        background: "linear-gradient(180deg, #1B48E8 0%, #1B48E8 68%, #2A5BF0 100%)",
      }}
    >
      {/* Hero Copy & Interactive URL Scanner */}
      <div className="relative z-20 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        {/* Pill Badge */}
        <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-white/30 bg-white/10 px-4 py-1.5 backdrop-blur-xs">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#1B48E8]">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 2L4 5.5V11.5C4 16.8 7.4 21.6 12 23C16.6 21.6 20 16.8 20 11.5V5.5L12 2Z"
                fill="currentColor"
              />
            </svg>
          </span>
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-white">
            AUTOMATED MONDAY WEBSITE WATCHDOG
          </span>
        </div>

        {/* Newsreader 300 Headline */}
        <h1 className="font-serif-display mx-auto max-w-3xl text-5xl font-light leading-[1.03] text-white sm:text-6xl lg:text-[74px]">
          Catch website hacks
          <br />
          before customers do.
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
          Automated weekly AI audits, 404 checkout checks, and plain-English PDF reports for
          business owners.
        </p>

        {/* Interactive URL Scanner Input Bar */}
        <div id="audit-box" className="mx-auto mt-9 max-w-2xl">
          <form
            onSubmit={handleAuditSubmit}
            noValidate
            className="flex flex-col gap-2 bg-white p-1.5 shadow-[0_18px_48px_rgba(9,16,45,0.28)] sm:flex-row sm:items-center"
          >
            <label htmlFor="audit-url-input" className="sr-only">
              Website URL
            </label>
            <input
              id="audit-url-input"
              type="text"
              inputMode="url"
              disabled={isScanning}
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Enter website URL (e.g., https://myshop.in)"
              className="w-full bg-transparent px-4 py-3 font-mono text-sm text-[#0B0B0F] placeholder:font-sans placeholder:text-[#71717A] focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isScanning}
              className="shrink-0 bg-[#0B0B0F] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1E293B] disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
            >
              {isScanning ? "Scanning..." : "Run Free Audit"}
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-5 text-xs font-medium text-white/85">
            <span>Includes 2 free website audits. No credit card required.</span>
            <Link
              href="/sample-report"
              prefetch={true}
              className="inline-flex items-center gap-1.5 font-semibold text-white underline-offset-4 hover:underline"
            >
              <span aria-hidden="true">▷</span>
              <span>View Sample Report</span>
            </Link>
          </div>

          {errorMsg && (
            <p
              className="mt-3 bg-[#DC2626] px-4 py-2 text-left text-xs font-medium text-white"
              role="alert"
            >
              {errorMsg}
            </p>
          )}

          {isScanning && (
            <div className="mt-4 border border-white/25 bg-[#12319E] p-4 text-left text-xs">
              <p className="font-mono font-semibold text-white">
                {PROGRESS_STEPS[stepIndex]}
              </p>
            </div>
          )}

          {upgradePrompt && (
            <div className="mt-4 border border-white/25 bg-[#12319E] p-4 text-left">
              <p className="text-sm font-semibold text-white">{upgradePrompt}</p>
              <div className="mt-3 flex flex-wrap gap-3">
                <Link
                  href="/dashboard/billing?upgrade=true"
                  className="bg-white px-4 py-2 text-xs font-semibold text-[#0B0B0F]"
                >
                  Upgrade to Weekly Shield (₹149 / 2 mos)
                </Link>
                <Link
                  href="/dashboard/audits"
                  className="border border-white/30 px-4 py-2 text-xs font-semibold text-white"
                >
                  View Past Audits
                </Link>
              </div>
            </div>
          )}

          {liveReport && (
            <div className="mt-6 border border-[#E4E4E7] bg-white p-5 text-left text-[#0B0B0F] shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] pb-3">
                <div>
                  <p className="font-mono text-xs text-[#52525B]">{liveReport.domain}</p>
                  <p className="font-serif-display text-2xl font-normal text-[#0B0B0F]">
                    {liveReport.aiSummary.overallHealth}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <ScoreGauge
                    score={liveReport.pageSpeed.mobile.performance}
                    label="Mobile"
                    size={58}
                  />
                  {liveReport.screenshots ? (
                    <button
                      type="button"
                      onClick={() => downloadAuditPdf(liveReport)}
                      className="bg-[#0B0B0F] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      Download PDF
                    </button>
                  ) : (
                    <Link
                      href="/dashboard/billing?upgrade=true"
                      className="bg-[#1B48E8] px-4 py-2 text-xs font-semibold text-white"
                    >
                      Unlock PDF
                    </Link>
                  )}
                </div>
              </div>
              <div className="mt-3 space-y-2">
                {liveReport.aiSummary.criticalIssues.slice(0, 3).map((issue, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs">
                    <SeverityPill level="CRITICAL" label="ISSUE" />
                    <span className="font-medium text-[#0B0B0F]">{issue.title}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tilting Dashboard Preview Rising Behind the Grass Hills */}
      <div className="relative z-10 mt-14 sm:mt-16">
        <TiltingDashboardPreview />
      </div>

      {/* WebGL Shader Wind-Swept Grass Hills Overlapping Lower Dashboard */}
      <div className="relative z-20 -mt-16 sm:-mt-28 lg:-mt-36">
        <WebGLGrassHills />

        {/* Marquee Over the Grass */}
        <div className="relative z-30 border-t border-white/15 bg-[#0B0B0F]/80 py-3 backdrop-blur-sm">
          <div className="overflow-hidden">
            <div className="animate-marquee items-center gap-10 px-4">
              {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                <div
                  key={`${item}-${idx}`}
                  className="flex shrink-0 items-center gap-2.5 font-mono text-xs font-medium tracking-wide text-white/90"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" aria-hidden="true" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
