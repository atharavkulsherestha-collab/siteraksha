"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { AuditResponse } from "@/types/audit";
import { downloadAuditPdf } from "@/lib/audit/pdfReport";
import { ScoreGauge } from "@/components/ScoreGauge";
import { SeverityPill } from "@/components/SeverityPill";

const PROGRESS_STEPS = [
  "Connecting to target host...",
  "Scanning mobile layout & 404 links...",
  "Running Lighthouse speed & AI analysis...",
];

interface OverviewClientProps {
  userEmail: string;
  initialTrialsUsed: number;
  isActiveShield: boolean;
  initialLatestHealth: string | null;
  monitoredSitesCount: number;
  initialLatestReport: AuditResponse | null;
}

export function OverviewClient({
  userEmail,
  initialTrialsUsed,
  isActiveShield,
  initialLatestHealth,
  monitoredSitesCount,
  initialLatestReport,
}: OverviewClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const scanUrlParam = searchParams.get("scanUrl");
  const autoRanRef = useRef(false);

  const [urlInput, setUrlInput] = useState(scanUrlParam ?? "");
  const [trialsUsed, setTrialsUsed] = useState(initialTrialsUsed);
  const [latestReport, setLatestReport] = useState<AuditResponse | null>(initialLatestReport);
  const [isScanning, setIsScanning] = useState(false);
  const [progressIndex, setProgressIndex] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [limitReachedMsg, setLimitReachedMsg] = useState<string | null>(
    !isActiveShield && initialTrialsUsed >= 2
      ? "You have used all 2 free website audits. Upgrade to Weekly Shield (₹149 for first 2 months, then ₹299/month) to continue."
      : null
  );

  useEffect(() => {
    if (!isScanning) return;
    const interval = setInterval(() => {
      setProgressIndex((prev) => (prev < PROGRESS_STEPS.length - 1 ? prev + 1 : prev));
    }, 3500);
    return () => clearInterval(interval);
  }, [isScanning]);

  const runAudit = useCallback(
    async (targetUrl: string) => {
      const trimmed = targetUrl.trim();
      if (!trimmed) {
        setErrorMsg("Please enter a website URL, such as youtube.com.");
        return;
      }

      setErrorMsg(null);
      setLimitReachedMsg(null);
      setProgressIndex(0);
      setIsScanning(true);

      try {
        const res = await fetch("/api/audit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: trimmed }),
        });

        const data = await res.json();
        if (
          res.status === 403 &&
          (data?.code === "TRIAL_LIMIT_REACHED" || data?.code === "DOMAIN_LIMIT_REACHED")
        ) {
          setLimitReachedMsg(data.error);
          return;
        }

        if (!res.ok) {
          setErrorMsg(data?.error || "Unable to complete audit. Please try again.");
          return;
        }

        setLatestReport(data as AuditResponse);
        if (!isActiveShield) {
          setTrialsUsed((prev) => Math.min(2, prev + 1));
        }
        router.refresh();
      } catch {
        setErrorMsg("Network error while running the audit. Please try again.");
      } finally {
        setIsScanning(false);
      }
    },
    [isActiveShield, router]
  );

  useEffect(() => {
    if (scanUrlParam && !autoRanRef.current) {
      autoRanRef.current = true;
      runAudit(scanUrlParam);
    }
  }, [scanUrlParam, runAudit]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    runAudit(urlInput);
  };

  const remainingTrials = Math.max(0, 2 - trialsUsed);
  const latestHealthLabel =
    latestReport?.aiSummary.overallHealth ?? initialLatestHealth ?? "No scans yet";

  const latestSeverity =
    latestHealthLabel === "Healthy"
      ? "PASSED"
      : latestHealthLabel === "Needs Attention"
      ? "WARNING"
      : latestHealthLabel === "Critical"
      ? "CRITICAL"
      : null;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#065F46]">
            Dashboard Overview
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
            Welcome, {userEmail}
          </h1>
          <p className="mt-1 text-sm text-[#52525B]">
            Run instant website health audits, download plain-English PDF reports, and track weekly
            monitoring.
          </p>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="surface-card rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#52525B]">Remaining Free Audits</p>
            <span className="h-2 w-2 rounded-full bg-[#059669]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#18181B]">
            {isActiveShield ? "Unlimited" : `${remainingTrials} of 2`}
          </p>
          <p className="mt-1 text-xs text-[#71717A]">
            {isActiveShield ? "Weekly Shield plan active" : "Limit 2 per account and domain"}
          </p>
        </div>

        <div className="surface-card rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#52525B]">Latest Health Status</p>
            {latestSeverity && <SeverityPill level={latestSeverity} label={latestHealthLabel} />}
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-[#18181B]">
            {latestHealthLabel}
          </p>
          <p className="mt-1 font-mono text-[11px] text-[#71717A]">
            {latestReport ? `Last scanned: ${latestReport.domain}` : "Run your first scan below"}
          </p>
        </div>

        <div className="surface-card rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#52525B]">Monitored Sites</p>
            <span className="font-mono text-[11px] font-semibold text-[#065F46]">ACTIVE</span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#18181B]">
            {monitoredSitesCount}
          </p>
          <p className="mt-1 text-xs text-[#71717A]">
            <Link href="/dashboard/websites" className="font-medium text-[#065F46] hover:underline">
              View website schedule
            </Link>
          </p>
        </div>
      </div>

      {/* Quick Run New Audit Card */}
      <div className="surface-card rounded-2xl p-6">
        <h2 className="font-heading text-lg font-bold text-[#18181B]">Run New Audit</h2>
        <p className="mt-1 text-sm text-[#52525B]">
          Enter your website domain to check mobile speed, broken 404 links, and hidden spam.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <label htmlFor="dashboard-audit-url" className="sr-only">
            Website URL
          </label>
          <input
            id="dashboard-audit-url"
            type="text"
            inputMode="url"
            disabled={isScanning}
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Enter website URL, e.g., youtube.com"
            className="flex-1 rounded-xl border border-[#E4E4E7] bg-[#F8F7F4] px-4 py-2.5 font-mono text-sm text-[#18181B] placeholder:font-sans placeholder:text-[#71717A] focus:border-[#059669] focus:outline-none focus:ring-4 focus:ring-[#059669]/10 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={isScanning}
            className="rounded-xl bg-[#059669] px-5 py-2.5 text-sm font-semibold text-[#FDFCFB] shadow-xs transition-colors hover:bg-[#065F46] disabled:opacity-60 cursor-pointer"
          >
            {isScanning ? "Scanning..." : "Run New Audit"}
          </button>
        </form>

        {isScanning && (
          <div className="mt-4 rounded-xl border border-[#059669]/30 bg-[#F8F7F4] p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-[#18181B]">
              <span>{PROGRESS_STEPS[progressIndex]}</span>
              <span className="font-mono text-[#52525B]">
                {progressIndex + 1} / {PROGRESS_STEPS.length}
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {PROGRESS_STEPS.map((label, idx) => (
                <div
                  key={label}
                  className={`h-1.5 rounded-full ${
                    idx <= progressIndex ? "bg-[#059669]" : "bg-[#E4E4E7]"
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {errorMsg && (
          <p className="mt-3 text-xs font-medium text-[#DC2626]" role="alert">
            {errorMsg}
          </p>
        )}

        {limitReachedMsg && (
          <div className="mt-5 rounded-xl border border-[#059669] bg-[#F8F7F4] p-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <SeverityPill level="WARNING" label="UPGRADE REQUIRED" />
                <h3 className="mt-2 font-heading text-base font-bold text-[#18181B]">
                  Weekly Shield Plan (₹149 for first 2 months, then ₹299/month)
                </h3>
                <p className="mt-1 text-sm text-[#52525B]">{limitReachedMsg}</p>
              </div>
              <Link
                href="/dashboard/billing"
                className="shrink-0 rounded-xl bg-[#059669] px-5 py-2.5 text-center text-sm font-semibold text-[#FDFCFB] hover:bg-[#065F46]"
              >
                Upgrade to Weekly Shield
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Latest Scan Summary Card */}
      {latestReport && (
        <div className="surface-card rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E4E7] pb-5">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-mono text-lg font-bold text-[#18181B]">
                  {latestReport.domain}
                </h2>
                <span className="rounded-md border border-[#E4E4E7] bg-[#F8F7F4] px-2 py-0.5 font-mono text-[11px] text-[#52525B]">
                  HTTP {latestReport.httpStatus}
                </span>
              </div>
              <p className="mt-1 font-mono text-xs text-[#52525B]">
                404 Links: {latestReport.brokenLinks.length} | Spam Matches:{" "}
                {latestReport.spamMatches.length}
              </p>
            </div>
            <div className="flex flex-col items-start sm:items-end gap-1.5">
              <div className="flex items-center gap-2.5">
                <Link
                  href="/dashboard/audits"
                  className="rounded-lg border border-hairline bg-subtle px-3.5 py-2 text-xs font-semibold text-primary hover:opacity-80"
                >
                  Full History
                </Link>
                {isActiveShield ? (
                  <button
                    type="button"
                    onClick={() => downloadAuditPdf(latestReport)}
                    className="rounded-lg bg-[#09090B] dark:bg-[#FAFAFA] px-4 py-2 text-xs font-semibold text-[#FAFAFA] dark:text-[#09090B] cursor-pointer"
                  >
                    Download PDF Report
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="rounded-lg border border-hairline bg-subtle px-4 py-2 text-xs font-semibold text-secondary opacity-75 cursor-not-allowed"
                  >
                    Download PDF Report (Locked)
                  </button>
                )}
              </div>
              {!isActiveShield && (
                <Link
                  href="/dashboard/billing?upgrade=true"
                  className="text-[11px] font-medium text-[#059669] hover:underline"
                >
                  Upgrade to Weekly Shield to download &amp; receive weekly PDF reports with screenshots
                </Link>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 border-b border-[#E4E4E7] py-5 sm:grid-cols-2">
            <ScoreGauge
              score={latestReport.pageSpeed.mobile.performance}
              label="Mobile Speed"
              sublabel={latestReport.pageSpeed.mobile.lcpDisplay ?? "PageSpeed 4G"}
            />
            <ScoreGauge
              score={latestReport.pageSpeed.desktop.performance}
              label="Desktop Speed"
              sublabel={latestReport.pageSpeed.desktop.lcpDisplay ?? "PageSpeed Desktop"}
            />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#DC2626]">
                Critical Issues ({latestReport.aiSummary.criticalIssues.length})
              </h3>
              {latestReport.aiSummary.criticalIssues.length === 0 ? (
                <p className="mt-2 text-sm text-[#065F46]">No critical issues found.</p>
              ) : (
                <ul className="mt-2.5 space-y-2 text-sm text-[#52525B]">
                  {latestReport.aiSummary.criticalIssues.map((issue) => (
                    <li
                      key={issue.title}
                      className="rounded-xl border border-[#DC2626]/20 bg-[#FEF2F2]/50 p-3.5"
                    >
                      <p className="font-semibold text-[#991B1B]">{issue.title}</p>
                      <p className="mt-1 text-xs">{issue.plainEnglishExplanation}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#065F46]">
                Working Well ({latestReport.aiSummary.workingWell.length})
              </h3>
              <ul className="mt-2.5 space-y-2 text-sm text-[#52525B]">
                {latestReport.aiSummary.workingWell.map((item) => (
                  <li
                    key={item}
                    className="rounded-xl border border-[#E4E4E7] bg-[#F8F7F4] p-3.5 text-xs"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {isActiveShield &&
            (latestReport.screenshots?.mobile || latestReport.screenshots?.desktop) && (
              <div className="mt-5 border-t border-hairline pt-5">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
                  Captured Page Screenshots (Weekly Shield)
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {latestReport.screenshots.mobile && (
                    <div className="rounded-xl border border-hairline bg-subtle p-3">
                      <p className="mb-2 font-mono text-[11px] text-secondary">
                        Mobile (390x844)
                      </p>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={latestReport.screenshots.mobile}
                        alt={`Mobile screenshot of ${latestReport.domain}`}
                        className="max-h-56 w-auto rounded-lg border border-hairline"
                      />
                    </div>
                  )}
                  {latestReport.screenshots.desktop && (
                    <div className="rounded-xl border border-hairline bg-subtle p-3">
                      <p className="mb-2 font-mono text-[11px] text-secondary">
                        Desktop (1280x800)
                      </p>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={latestReport.screenshots.desktop}
                        alt={`Desktop screenshot of ${latestReport.domain}`}
                        className="max-h-56 w-full rounded-lg border border-hairline object-cover object-top"
                      />
                    </div>
                  )}
                  {latestReport.screenshots.offendingPage && (
                    <div className="rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2]/40 dark:bg-[#DC2626]/10 p-3 sm:col-span-2">
                      <p className="mb-2 font-mono text-[11px] font-semibold text-[#DC2626]">
                        Offending Page: {latestReport.screenshots.offendingPage.url} (
                        {latestReport.screenshots.offendingPage.reason})
                      </p>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={latestReport.screenshots.offendingPage.image}
                        alt={`Offending page screenshot of ${latestReport.screenshots.offendingPage.url}`}
                        className="max-h-60 w-full rounded-lg border border-hairline object-cover object-top"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
        </div>
      )}
    </div>
  );
}
