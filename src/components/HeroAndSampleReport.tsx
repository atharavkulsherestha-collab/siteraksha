"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { AuditResponse } from "@/types/audit";
import { downloadAuditPdf } from "@/lib/audit/pdfReport";
import { createClient } from "@/lib/supabase/client";
import { ScoreGauge } from "@/components/ScoreGauge";
import { SeverityPill } from "@/components/SeverityPill";
import { SpotlightCard } from "@/components/SpotlightCard";

type ReportTab = "critical" | "speed" | "security";

const PROGRESS_STEPS = [
  "Connecting to target host...",
  "Scanning mobile layout & 404 links...",
  "Running Lighthouse speed & AI analysis...",
];

const HERO_TELEMETRY_CHECKS = [
  { label: "Checking HTTP Status", badge: "200 OK", latency: "42ms" },
  { label: "Scanning Mobile Viewport 390x844", badge: "390px FIT", latency: "118ms" },
  { label: "Inspecting Sitemap for Malware/Spam", badge: "CLEAN", latency: "64ms" },
  { label: "Auditing Core Web Vitals", badge: "92/100", latency: "210ms" },
];

const SAMPLE_REPORT: AuditResponse = {
  domain: "youtube.com",
  normalizedUrl: "https://youtube.com",
  auditedAt: "2026-12-15T07:00:00.000Z",
  httpStatus: 200,
  loadTimeMs: 1420,
  mobileOverflow: false,
  mobileScrollWidth: 390,
  mobileClientWidth: 390,
  desktopOverflow: false,
  consoleErrors: [],
  checkedLinksCount: 10,
  brokenLinks: [
    { url: "https://youtube.com/services/gst-filing", status: 404, source: "Homepage Menu" },
    { url: "https://youtube.com/brochure-2025.pdf", status: 404, source: "Pricing Page" },
    { url: "https://youtube.com/old-contact", status: 404, source: "Footer" },
  ],
  spamMatches: [
    {
      keyword: "casino",
      location: "Footer section",
      snippet: "Hidden outbound link pointing to unrecognized gambling domain",
    },
  ],
  pageSpeed: {
    mobile: { performance: 45, seo: 82, accessibility: 76, lcpDisplay: "4.8 s" },
    desktop: { performance: 78, seo: 88, accessibility: 84, lcpDisplay: "2.1 s" },
  },
  aiSummary: {
    overallHealth: "Critical",
    criticalIssues: [
      {
        title: "Hidden Casino Spam Injection Detected",
        impact: "HIGH RISK",
        plainEnglishExplanation:
          "Found 1 hidden outbound link in the footer template pointing to an unrecognized gambling domain. Google can flag your site as compromised and drop your search rankings.",
      },
      {
        title: "3 Broken 404 Links Found on Customer Pages",
        impact: "404 NOT FOUND",
        plainEnglishExplanation:
          "Three internal links point to missing pages. Customers clicking these links see an error page instead of your services or brochure.",
      },
    ],
    uxAndSpeedWarnings: [
      {
        title: "Slow Mobile Speed Score (45/100)",
        detail:
          "First screen takes 4.8 seconds to load on standard Indian 4G mobile data. Compressing large PNG banner images to WebP can save roughly 1.9 seconds.",
      },
    ],
    workingWell: [
      "HTTPS SSL certificate is valid and properly configured.",
      "Mobile layout fits cleanly within a 390px phone screen with no horizontal overflow.",
    ],
    aiGenerated: false,
  },
};

function normalizeClientInput(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const withoutProtocol = trimmed.replace(/^https?:\/\//i, "");
  const host = withoutProtocol.split("/")[0].split("?")[0];
  if (!host || !host.includes(".") || host.length < 4 || /\s/.test(host)) {
    return null;
  }
  return trimmed;
}

export function HeroAndSampleReport() {
  const router = useRouter();
  const [urlInput, setUrlInput] = useState("");
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [upgradePrompt, setUpgradePrompt] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [progressIndex, setProgressIndex] = useState(0);
  const [liveReport, setLiveReport] = useState<AuditResponse | null>(null);
  const [activeTab, setActiveTab] = useState<ReportTab>("critical");
  const [isActiveShield, setIsActiveShield] = useState(false);
  const [telemetryIndex, setTelemetryIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTelemetryIndex((prev) => (prev + 1) % HERO_TELEMETRY_CHECKS.length);
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(async ({ data }) => {
      const user = data.session?.user;
      if (!user) {
        setIsActiveShield(false);
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("plan_status, plan_expires_at")
        .eq("id", user.id)
        .maybeSingle();
      const active =
        profile?.plan_status === "active_shield" &&
        (!profile.plan_expires_at || new Date(profile.plan_expires_at).getTime() > Date.now());
      setIsActiveShield(Boolean(active));
    });
  }, []);

  useEffect(() => {
    if (!isScanning) return;
    const interval = setInterval(() => {
      setProgressIndex((prev) => (prev < PROGRESS_STEPS.length - 1 ? prev + 1 : prev));
    }, 2200);
    return () => clearInterval(interval);
  }, [isScanning]);

  const activeReport = liveReport ?? SAMPLE_REPORT;

  const handleAuditSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validInput = normalizeClientInput(urlInput);
    if (!validInput) {
      setErrorMsg("Please enter a valid website domain, such as youtube.com or yourbusiness.co.in.");
      return;
    }

    setErrorMsg(null);
    setUpgradePrompt(null);

    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      const nextTarget = `/dashboard?scanUrl=${encodeURIComponent(validInput)}`;
      router.push(`/login?next=${encodeURIComponent(nextTarget)}`);
      return;
    }

    setProgressIndex(0);
    setIsScanning(true);

    const reportEl = document.getElementById("sample-report");
    if (reportEl) {
      reportEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }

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
      setActiveTab("critical");
    } catch {
      setErrorMsg("Network error while running the audit. Please check your connection and retry.");
    } finally {
      setIsScanning(false);
    }
  };

  const mobilePerf = activeReport.pageSpeed.mobile.performance;
  const desktopPerf = activeReport.pageSpeed.desktop.performance;
  const overallSeverity =
    activeReport.aiSummary.overallHealth === "Healthy"
      ? "PASSED"
      : activeReport.aiSummary.overallHealth === "Needs Attention"
      ? "WARNING"
      : "CRITICAL";

  return (
    <>
      {/* Hero Section with Vercel/Linear Hairline Dot-Matrix Backdrop */}
      <section className="relative overflow-hidden border-b border-hairline bg-transparent py-20 sm:py-28">
        <div
          className="hero-dot-grid pointer-events-none absolute inset-0 opacity-60 dark:opacity-35"
          aria-hidden="true"
        />
        {/* Sweeping Emerald Scanline Pulse */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#10B981]/60 to-transparent opacity-70 animate-pulse"
          aria-hidden="true"
        />
        {/* Animated Rotating Concentric Cyber-Shield Radar Ring */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-50 dark:opacity-45"
          aria-hidden="true"
        >
          <svg width="720" height="720" viewBox="0 0 680 680" fill="none">
            <circle cx="340" cy="340" r="150" stroke="currentColor" strokeWidth="1" className="text-[#D4D4D8] dark:text-[#10B981]/25" />
            <circle cx="340" cy="340" r="240" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" className="text-[#D4D4D8] dark:text-[#06B6D4]/25" />
            <circle cx="340" cy="340" r="330" stroke="currentColor" strokeWidth="1" className="text-[#E4E4E7] dark:text-[#10B981]/15" />
            <g className="radar-sweep">
              <path
                d="M340 340L340 10A330 330 0 0 1 573 107Z"
                fill="url(#radarGradient)"
              />
            </g>
            <defs>
              <linearGradient id="radarGradient" x1="340" y1="10" x2="540" y2="240" gradientUnits="userSpaceOnUse">
                <stop stopColor="#10B981" stopOpacity="0.32" />
                <stop offset="1" stopColor="#06B6D4" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-surface/90 px-4 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-primary shadow-[0_0_24px_rgba(16,185,129,0.18)] backdrop-blur-md">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#10B981] shadow-[0_0_10px_#10B981]" aria-hidden="true" />
            <span>AUTOMATED WEBSITE WATCHDOG</span>
          </div>

          <h1 className="bg-gradient-to-b from-primary via-primary to-secondary bg-clip-text font-heading text-4xl font-bold tracking-[-0.03em] text-transparent sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
            Catch Website Hacks, 404 Errors &amp; Speed Drops Before Your Customers Do.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-secondary sm:text-lg">
            Automated weekly AI website audits and simple PDF health reports for Indian business
            owners who don&apos;t have a full-time tech team.
          </p>

          {/* AI Command-Bar Style URL Scanner */}
          <div id="audit-box" className="mx-auto mt-10 max-w-2xl">
            <form
              onSubmit={handleAuditSubmit}
              noValidate
              className={`group relative overflow-hidden rounded-[24px] border bg-[#141519] text-left shadow-2xl transition-all duration-300 ${
                isScanning
                  ? "border-emerald-400/50 ring-4 ring-emerald-500/20"
                  : "border-white/10 focus-within:border-emerald-400/40 focus-within:ring-4 focus-within:ring-emerald-500/15"
              }`}
            >
              {/* Bottom Ribbed Light-Wave Glow */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 bottom-0 h-16 transition-opacity duration-500 ${
                  isScanning
                    ? "opacity-95"
                    : "opacity-45 group-focus-within:opacity-80"
                }`}
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, rgba(16,185,129,0.22) 0px, rgba(16,185,129,0.22) 2px, transparent 2px, transparent 8px), radial-gradient(ellipse at 50% 100%, rgba(16,185,129,0.38) 0%, rgba(6,182,212,0.2) 45%, transparent 75%)",
                  maskImage: "linear-gradient(to top, black 0%, transparent 100%)",
                  WebkitMaskImage: "linear-gradient(to top, black 0%, transparent 100%)",
                }}
              />

              {/* Top Input Area */}
              <div className="relative z-10 px-5 pt-4 pb-2">
                <label htmlFor="audit-url-input" className="sr-only">
                  Website URL
                </label>
                <div className="flex items-center gap-3">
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
                    placeholder="Enter website URL to scan (e.g., https://myshop.in)..."
                    className="w-full bg-transparent py-2 font-mono text-sm text-white placeholder:font-sans placeholder:text-zinc-400 focus:outline-none disabled:opacity-60 sm:text-base"
                  />
                  <kbd className="hidden sm:inline-flex shrink-0 items-center rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-400">
                    Enter ↵
                  </kbd>
                </div>
              </div>

              {/* Bottom Action Bar */}
              <div className="relative z-10 flex items-center justify-between px-4 pb-3.5 pt-2">
                <div className="relative flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setUrlInput("https://youtube.com");
                      setDemoMenuOpen(false);
                    }}
                    title="Quick-fill sample URL"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => setDemoMenuOpen((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                  >
                    <span>Quick Demo</span>
                    <span className="text-[10px] text-zinc-400">⌄</span>
                  </button>

                  {demoMenuOpen && (
                    <div className="absolute left-0 bottom-11 z-30 w-60 rounded-xl border border-white/10 bg-[#141519] p-1.5 shadow-2xl">
                      <button
                        type="button"
                        onClick={() => {
                          setUrlInput("https://youtube.com");
                          setDemoMenuOpen(false);
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left font-mono text-xs text-zinc-200 hover:bg-white/10 cursor-pointer"
                      >
                        <span>https://youtube.com</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUrlInput("https://dropodropshipping.com");
                          setDemoMenuOpen(false);
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left font-mono text-xs text-zinc-200 hover:bg-white/10 cursor-pointer"
                      >
                        <span>https://dropodropshipping.com</span>
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isScanning}
                  aria-label={isScanning ? "Scanning website" : "Run Free Audit"}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-all duration-150 hover:bg-emerald-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                >
                  {isScanning ? (
                    <svg
                      className="h-4 w-4 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        stroke="currentColor"
                        strokeOpacity="0.25"
                        strokeWidth="2.5"
                      />
                      <path
                        d="M21 12a9 9 0 0 0-9-9"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  ) : (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M8 12.5V3.5M8 3.5L4 7.5M8 3.5L12 7.5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </form>

            {errorMsg && (
              <p className="mt-3 text-left text-xs font-medium text-[#DC2626]" role="alert">
                {errorMsg}
              </p>
            )}

            {upgradePrompt && (
              <div className="surface-card mt-4 rounded-xl border-[#059669] p-5 text-left">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-heading text-base font-bold text-primary">
                    Free Trial Limit Reached
                  </p>
                  <SeverityPill level="WARNING" label="LIMIT REACHED" />
                </div>
                <p className="mt-1.5 text-sm text-secondary">{upgradePrompt}</p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Link
                    href="/dashboard/billing?upgrade=true"
                    className="rounded-lg bg-[#059669] px-4 py-2 text-xs font-semibold text-[#FFFFFF] hover:bg-[#065F46]"
                  >
                    Upgrade to Weekly Shield (₹149 / 2 months)
                  </Link>
                  <Link
                    href="/dashboard/audits"
                    className="rounded-lg border border-hairline bg-subtle px-4 py-2 text-xs font-semibold text-primary"
                  >
                    View Past Audits
                  </Link>
                </div>
              </div>
            )}

            <p className="mt-3.5 text-xs font-medium text-secondary">
              Includes 2 free website audits. No credit card required.
            </p>

            {/* 3D Isometric Tilted Perspective Card Wall */}
            <div className="perspective-wall-wrap mx-auto mt-10 max-w-4xl">
              <div className="perspective-card-wall grid grid-cols-1 gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">
                <SpotlightCard className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-secondary">
                      Mobile Speed
                    </span>
                    <SeverityPill level="PASSED" label="92/100" />
                  </div>
                  <div className="mt-3 flex items-center justify-center">
                    <ScoreGauge score={92} label="Lighthouse" size={68} />
                  </div>
                </SpotlightCard>

                <SpotlightCard className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-secondary">
                      404 Link Radar
                    </span>
                    <SeverityPill level="PASSED" label="0 BROKEN" />
                  </div>
                  <p className="mt-4 font-heading text-lg font-bold text-primary">
                    15 / 15 URLs OK
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-secondary">
                    HTTP 200 verified across nav &amp; footer
                  </p>
                </SpotlightCard>

                <SpotlightCard className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-secondary">
                      Malware Shield
                    </span>
                    <SeverityPill level="PASSED" label="CLEAN" />
                  </div>
                  <p className="mt-4 font-heading text-lg font-bold text-primary">
                    Zero SEO Spam
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-secondary">
                    Sitemap &amp; sub-pages clear
                  </p>
                </SpotlightCard>

                <SpotlightCard className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-secondary">
                      Weekly Report
                    </span>
                    <SeverityPill level="PASSED" label="MON 9 AM" />
                  </div>
                  <p className="mt-4 font-heading text-lg font-bold text-primary">
                    PDF + Screenshots
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-secondary">
                    Delivered to your Gmail
                  </p>
                </SpotlightCard>
              </div>
            </div>

            {/* Interactive Live Telemetry Preview Widget */}
            <div className="surface-card mx-auto mt-8 max-w-xl rounded-2xl p-4 text-left animate-fade-up">
              <div className="flex items-center justify-between border-b border-hairline pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#059669]" />
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">
                    Live Watchdog Telemetry
                  </span>
                </div>
                <span className="font-mono text-[11px] text-secondary">
                  {HERO_TELEMETRY_CHECKS[telemetryIndex].latency}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {HERO_TELEMETRY_CHECKS.map((item, idx) => {
                  const isActive = idx === telemetryIndex;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => setTelemetryIndex(idx)}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-all duration-150 cursor-pointer ${
                        isActive
                          ? "border-[#059669]/50 bg-[#059669]/5 text-primary"
                          : "border-hairline bg-subtle/40 text-secondary hover:text-primary"
                      }`}
                    >
                      <span className="truncate font-mono text-[11px] font-medium">
                        {item.label}
                      </span>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                          isActive
                            ? "bg-[#059669] text-[#FFFFFF]"
                            : "border border-hairline bg-surface text-secondary"
                        }`}
                      >
                        {item.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Sample / Live Telemetry Report Section */}
      <section id="sample-report" className="border-b border-hairline bg-page py-16 sm:py-22">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#059669]">
                {liveReport ? "Live Telemetry Audit" : "Interactive Sample Report"}
              </p>
              <h2 className="mt-1.5 font-heading text-2xl font-bold tracking-[-0.02em] text-primary sm:text-3xl">
                {liveReport
                  ? `Diagnostic Results for ${liveReport.domain}`
                  : "See What SiteRaksha Checks Every Monday"}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {liveReport && (
                <button
                  type="button"
                  onClick={() => {
                    setLiveReport(null);
                    setUrlInput("");
                  }}
                  className="rounded-lg border border-hairline bg-surface px-3.5 py-2 text-xs font-semibold text-secondary shadow-xs transition-all duration-150 hover:text-primary cursor-pointer"
                >
                  Reset to Sample
                </button>
              )}
              {isActiveShield ? (
                <button
                  type="button"
                  onClick={() => downloadAuditPdf(activeReport)}
                  disabled={isScanning}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#09090B] dark:bg-[#FAFAFA] px-4 py-2.5 text-xs font-semibold text-[#FAFAFA] dark:text-[#09090B] shadow-xs transition-all duration-150 hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
                    <path
                      d="M7.5 2V9.5M7.5 9.5L4.5 6.5M7.5 9.5L10.5 6.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M2.5 11.5V12.5H12.5V11.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>Download PDF Report</span>
                </button>
              ) : (
                <div className="flex flex-col items-start sm:items-end gap-1">
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    title="Upgrade to Weekly Shield to download PDF reports"
                    className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-subtle px-4 py-2 text-xs font-semibold text-secondary opacity-75 cursor-not-allowed"
                  >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                      <rect x="2.5" y="6" width="9" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.3" />
                      <path d="M4.5 6V4.5a2.5 2.5 0 0 1 5 0V6" stroke="currentColor" strokeWidth="1.3" />
                    </svg>
                    <span>Download PDF Report (Locked)</span>
                  </button>
                  <Link
                    href="/pricing"
                    className="text-[11px] font-medium text-[#059669] hover:underline"
                  >
                    Upgrade to Weekly Shield to download &amp; receive weekly PDF reports with screenshots
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Sleek Live Step Tracker with Animated Progress Bars & Status Pills */}
          {isScanning && (
            <div className="surface-card mb-6 rounded-2xl p-5" role="status" aria-live="polite">
              <div className="flex items-center justify-between gap-4 border-b border-hairline pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#059669]" />
                  <span className="font-mono text-xs font-semibold text-primary">
                    LIVE AUDIT PIPELINE
                  </span>
                </div>
                <span className="rounded-full border border-[#059669]/30 bg-[#059669]/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#059669]">
                  STEP {progressIndex + 1} / {PROGRESS_STEPS.length}
                </span>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-subtle">
                <div
                  className="h-full rounded-full bg-[#059669] transition-all duration-500 ease-out"
                  style={{
                    width: `${Math.round(((progressIndex + 1) / PROGRESS_STEPS.length) * 100)}%`,
                  }}
                />
              </div>
              <ul className="mt-4 space-y-2.5">
                {PROGRESS_STEPS.map((stepLabel, idx) => {
                  const completed = idx < progressIndex;
                  const active = idx === progressIndex;
                  return (
                    <li
                      key={stepLabel}
                      className="flex items-center justify-between gap-3 rounded-xl border border-hairline bg-subtle/40 px-3.5 py-2.5 text-xs sm:text-sm"
                    >
                      <div className="flex items-center gap-3">
                        {completed ? (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#059669]/15 text-[#059669]">
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                              <path
                                d="M2.5 6.2L4.8 8.5L9.5 3.5"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </span>
                        ) : active ? (
                          <span className="flex h-5 w-5 items-center justify-center">
                            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#059669]" />
                          </span>
                        ) : (
                          <span className="flex h-5 w-5 items-center justify-center">
                            <span className="h-2 w-2 rounded-full bg-[#D4D4D8] dark:bg-[#3F3F46]" />
                          </span>
                        )}
                        <span
                          className={`font-mono text-xs ${
                            active
                              ? "font-semibold text-primary"
                              : completed
                              ? "text-[#059669]"
                              : "text-secondary"
                          }`}
                        >
                          {stepLabel}
                        </span>
                      </div>
                      <span
                        className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          completed
                            ? "bg-[#059669]/15 text-[#059669]"
                            : active
                            ? "bg-[#059669] text-[#FFFFFF]"
                            : "bg-surface text-secondary border border-hairline"
                        }`}
                      >
                        {completed ? "DONE" : active ? "RUNNING" : "PENDING"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Elevated Telemetry Report Card */}
          <div className="surface-card overflow-hidden rounded-2xl">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline bg-subtle/60 px-5 py-4 sm:px-7">
              <div className="flex items-center gap-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-hairline bg-surface shadow-xs">
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                    <path
                      d="M4.5 2.5H11L14.5 6V15.5H4.5V2.5Z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    <path d="M10.5 2.5V6.5H14.5" stroke="currentColor" strokeWidth="1.5" />
                    <path
                      d="M7 9.5H12M7 12.5H10.5"
                      stroke="#059669"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-primary sm:text-base">
                      {activeReport.domain}
                    </span>
                    <span className="rounded-md border border-hairline bg-surface px-2 py-0.5 font-mono text-[11px] font-medium text-secondary">
                      {liveReport ? "LIVE AUDIT" : "SAMPLE REPORT"}
                    </span>
                    <span
                      className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                        activeReport.httpStatus >= 200 && activeReport.httpStatus < 400
                          ? "border-[#059669]/30 bg-[#ECFDF5] text-[#065F46] dark:bg-[#059669]/15 dark:text-[#6EE7B7]"
                          : "border-[#DC2626]/30 bg-[#FEF2F2] text-[#DC2626]"
                      }`}
                    >
                      {activeReport.httpStatus} OK
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-secondary">
                    Latency {(activeReport.loadTimeMs / 1000).toFixed(2)}s |{" "}
                    {activeReport.checkedLinksCount} internal links verified
                  </p>
                </div>
              </div>

              <SeverityPill
                level={overallSeverity}
                label={
                  overallSeverity === "CRITICAL"
                    ? "HIGH RISK"
                    : overallSeverity === "PASSED"
                    ? "CLEAN"
                    : "WARNING"
                }
              />
            </div>

            {/* Circular SVG Score Rings + Telemetry Strip */}
            <div className="grid grid-cols-1 divide-y divide-[#E4E4E7] dark:divide-white/[0.08] border-b border-hairline sm:grid-cols-2 lg:grid-cols-4 sm:divide-x sm:divide-y-0">
              <div className="p-5 sm:px-6">
                <ScoreGauge
                  score={mobilePerf}
                  label="Mobile Speed"
                  sublabel={
                    activeReport.pageSpeed.mobile.lcpDisplay
                      ? `LCP ${activeReport.pageSpeed.mobile.lcpDisplay}`
                      : "PageSpeed 4G"
                  }
                />
              </div>

              <div className="p-5 sm:px-6">
                <ScoreGauge
                  score={desktopPerf}
                  label="Desktop Speed"
                  sublabel={
                    activeReport.pageSpeed.desktop.lcpDisplay
                      ? `LCP ${activeReport.pageSpeed.desktop.lcpDisplay}`
                      : "PageSpeed Desktop"
                  }
                />
              </div>

              <div className="flex flex-col justify-center p-5 sm:px-6">
                <p className="text-xs font-medium text-secondary">Broken 404 Links</p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-xl font-bold tabular-nums text-primary">
                    {activeReport.brokenLinks.length} Found
                  </span>
                  <SeverityPill
                    level={activeReport.brokenLinks.length === 0 ? "PASSED" : "CRITICAL"}
                    label={activeReport.brokenLinks.length === 0 ? "CLEAN" : "404 NOT FOUND"}
                  />
                </div>
              </div>

              <div className="flex flex-col justify-center p-5 sm:px-6">
                <p className="text-xs font-medium text-secondary">Casino Spam Check</p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span
                    className={`font-heading text-xl font-bold ${
                      activeReport.spamMatches.length > 0 ? "text-[#DC2626]" : "text-[#059669]"
                    }`}
                  >
                    {activeReport.spamMatches.length > 0 ? "Alert" : "Clean"}
                  </span>
                  <SeverityPill
                    level={activeReport.spamMatches.length > 0 ? "CRITICAL" : "PASSED"}
                    label={activeReport.spamMatches.length > 0 ? "HIGH RISK" : "CLEAN"}
                  />
                </div>
              </div>
            </div>

            {/* Report Tabs */}
            <div
              className="flex overflow-x-auto border-b border-hairline bg-subtle/40 px-5 sm:px-7"
              role="tablist"
              aria-label="Audit report sections"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "critical"}
                onClick={() => setActiveTab("critical")}
                className={`border-b-2 px-4 py-3.5 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === "critical"
                    ? "border-[#059669] text-[#059669]"
                    : "border-transparent text-secondary hover:text-primary"
                }`}
              >
                Critical Issues ({activeReport.aiSummary.criticalIssues.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "speed"}
                onClick={() => setActiveTab("speed")}
                className={`border-b-2 px-4 py-3.5 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === "speed"
                    ? "border-[#059669] text-[#059669]"
                    : "border-transparent text-secondary hover:text-primary"
                }`}
              >
                Speed &amp; Mobile
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "security"}
                onClick={() => setActiveTab("security")}
                className={`border-b-2 px-4 py-3.5 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === "security"
                    ? "border-[#059669] text-[#059669]"
                    : "border-transparent text-secondary hover:text-primary"
                }`}
              >
                Security Scan
              </button>
            </div>

            {/* Tab Panels */}
            <div className="p-5 sm:p-7">
              {activeTab === "critical" && (
                <div className="space-y-4" role="tabpanel">
                  {activeReport.aiSummary.criticalIssues.length === 0 ? (
                    <div className="rounded-xl border border-[#059669]/30 bg-[#ECFDF5] dark:bg-[#059669]/10 p-4 text-sm text-[#065F46] dark:text-[#6EE7B7]">
                      Zero critical issues were found during this scan.
                    </div>
                  ) : (
                    activeReport.aiSummary.criticalIssues.map((issue) => (
                      <div
                        key={issue.title}
                        className="rounded-xl border border-[#DC2626]/25 bg-[#FEF2F2]/60 dark:bg-[#DC2626]/10 p-4 sm:p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-heading text-sm font-bold text-[#DC2626] dark:text-[#FCA5A5] sm:text-base">
                            {issue.title}
                          </h3>
                          <SeverityPill level="CRITICAL" label={issue.impact} />
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-secondary">
                          {issue.plainEnglishExplanation}
                        </p>
                      </div>
                    ))
                  )}

                  {activeReport.spamMatches.length > 0 && (
                    <div className="rounded-xl border border-[#DC2626]/25 bg-[#FEF2F2]/60 dark:bg-[#DC2626]/10 p-4">
                      <h3 className="font-heading text-sm font-bold text-[#DC2626] dark:text-[#FCA5A5]">
                        Exact Spam / Malware Offending URLs
                      </h3>
                      <ul className="mt-3 divide-y divide-[#E4E4E7] dark:divide-white/[0.08] rounded-lg border border-hairline bg-surface text-xs">
                        {activeReport.spamMatches.map((match) => (
                          <li
                            key={`${match.keyword}:${match.location}`}
                            className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5"
                          >
                            <code className="font-mono text-primary break-all">
                              {match.location}
                            </code>
                            <span className="font-mono font-semibold text-[#DC2626]">
                              Keyword: {match.keyword}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeReport.brokenLinks.length > 0 && (
                    <div className="rounded-xl border border-hairline bg-subtle/60 p-4">
                      <h3 className="font-heading text-sm font-bold text-primary">
                        Detected Broken 404 URLs
                      </h3>
                      <ul className="mt-3 divide-y divide-[#E4E4E7] dark:divide-white/[0.08] rounded-lg border border-hairline bg-surface text-xs sm:text-sm">
                        {activeReport.brokenLinks.map((link) => (
                          <li
                            key={link.url}
                            className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5"
                          >
                            <code className="font-mono text-xs text-primary break-all">
                              {link.url}
                            </code>
                            <span className="font-mono text-xs font-semibold text-[#DC2626]">
                              {link.status} NOT FOUND
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeReport.aiSummary.workingWell.length > 0 && (
                    <div className="rounded-xl border border-hairline bg-subtle/60 p-4">
                      <h3 className="font-heading text-sm font-bold text-[#059669]">
                        What Is Working Well
                      </h3>
                      <ul className="mt-2.5 space-y-2 text-sm text-secondary">
                        {activeReport.aiSummary.workingWell.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#059669]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "speed" && (
                <div className="space-y-5" role="tabpanel">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-hairline bg-subtle/60 p-5">
                      <ScoreGauge
                        score={mobilePerf}
                        label="Mobile Performance"
                        sublabel={`SEO: ${activeReport.pageSpeed.mobile.seo ?? "N/A"} | Accessibility: ${activeReport.pageSpeed.mobile.accessibility ?? "N/A"}`}
                      />
                    </div>
                    <div className="rounded-xl border border-hairline bg-subtle/60 p-5">
                      <ScoreGauge
                        score={desktopPerf}
                        label="Desktop Performance"
                        sublabel={`SEO: ${activeReport.pageSpeed.desktop.seo ?? "N/A"} | Accessibility: ${activeReport.pageSpeed.desktop.accessibility ?? "N/A"}`}
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-hairline bg-surface p-5">
                    <h3 className="font-heading text-sm font-bold text-primary">
                      UX &amp; Speed Warnings
                    </h3>
                    {activeReport.aiSummary.uxAndSpeedWarnings.length === 0 ? (
                      <p className="mt-2 text-sm text-[#059669]">
                        No mobile layout overflow or speed warnings detected.
                      </p>
                    ) : (
                      <ul className="mt-3 space-y-2.5 text-sm text-secondary">
                        {activeReport.aiSummary.uxAndSpeedWarnings.map((warn) => (
                          <li key={warn.title} className="flex items-start gap-2.5">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]" />
                            <span>
                              <strong className="text-primary">{warn.title}:</strong> {warn.detail}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "security" && (
                <div className="space-y-3" role="tabpanel">
                  <div
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3.5 ${
                      activeReport.spamMatches.length > 0
                        ? "border-[#DC2626]/25 bg-[#FEF2F2]/60 dark:bg-[#DC2626]/10"
                        : "border-hairline bg-subtle/60"
                    }`}
                  >
                    <div>
                      <p
                        className={`text-sm font-semibold ${
                          activeReport.spamMatches.length > 0
                            ? "text-[#DC2626] dark:text-[#FCA5A5]"
                            : "text-primary"
                        }`}
                      >
                        Hidden Casino &amp; Gambling Spam Check
                      </p>
                      <p className="text-xs text-secondary">
                        Scans DOM text, footer links, /blog, and /sitemap.xml for unauthorized SEO
                        spam keywords.
                      </p>
                    </div>
                    <SeverityPill
                      level={activeReport.spamMatches.length > 0 ? "CRITICAL" : "PASSED"}
                      label={
                        activeReport.spamMatches.length > 0
                          ? `HIGH RISK (${activeReport.spamMatches.length})`
                          : "CLEAN"
                      }
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-hairline bg-subtle/60 px-4 py-3.5">
                    <div>
                      <p className="text-sm font-semibold text-primary">
                        Mobile Horizontal Overflow Check
                      </p>
                      <p className="font-mono text-xs text-secondary">
                        scrollWidth: {activeReport.mobileScrollWidth}px | clientWidth:{" "}
                        {activeReport.mobileClientWidth}px
                      </p>
                    </div>
                    <SeverityPill
                      level={activeReport.mobileOverflow ? "WARNING" : "PASSED"}
                      label={activeReport.mobileOverflow ? "WARNING" : "CLEAN"}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-hairline bg-subtle/60 px-4 py-3.5">
                    <div>
                      <p className="text-sm font-semibold text-primary">
                        Runtime JavaScript Console Errors
                      </p>
                      <p className="font-mono text-xs text-secondary">
                        {activeReport.consoleErrors.length} error(s) captured
                      </p>
                    </div>
                    <SeverityPill
                      level={activeReport.consoleErrors.length > 0 ? "WARNING" : "PASSED"}
                      label={activeReport.consoleErrors.length > 0 ? "WARNING" : "CLEAN"}
                    />
                  </div>
                </div>
              )}

              {/* Collapsible Technical Details */}
              <details className="mt-6 rounded-xl border border-hairline bg-subtle/50 px-4 py-3">
                <summary className="cursor-pointer font-mono text-xs font-semibold text-secondary select-none hover:text-primary">
                  Technical Diagnostics &amp; Raw Crawl Metadata
                </summary>
                <div className="mt-3 grid grid-cols-1 gap-2 border-t border-hairline pt-3 font-mono text-xs text-secondary sm:grid-cols-2">
                  <p>Normalized URL: {activeReport.normalizedUrl}</p>
                  <p>HTTP Status: {activeReport.httpStatus}</p>
                  <p>Desktop Overflow: {activeReport.desktopOverflow ? "Yes" : "No"}</p>
                  <p>Mobile Overflow: {activeReport.mobileOverflow ? "Yes" : "No"}</p>
                  <p>Internal Links Checked: {activeReport.checkedLinksCount}</p>
                  <p>
                    AI Summary:{" "}
                    {activeReport.aiSummary.aiGenerated ? "Gemini 2.5 Flash" : "Standard"}
                  </p>
                </div>
              </details>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
