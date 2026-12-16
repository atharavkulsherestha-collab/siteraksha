"use client";

import { useState } from "react";
import Link from "next/link";
import type { ScanRecord } from "@/lib/supabase/profile";
import { downloadAuditPdf } from "@/lib/audit/pdfReport";
import { SeverityPill } from "@/components/SeverityPill";
import { ScoreGauge } from "@/components/ScoreGauge";

interface AuditsTableClientProps {
  scans: ScanRecord[];
  isActiveShield: boolean;
}

export function AuditsTableClient({ scans, isActiveShield }: AuditsTableClientProps) {
  const [selectedScan, setSelectedScan] = useState<ScanRecord | null>(null);

  const toSeverity = (health: string) => {
    if (health === "Healthy") return "PASSED";
    if (health === "Needs Attention") return "WARNING";
    return "CRITICAL";
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#065F46]">
            Audit History &amp; PDF Reports
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-[#18181B]">
            Past Website Audits
          </h1>
        </div>
        <Link
          href="/dashboard"
          className="rounded-xl bg-[#059669] px-4 py-2 text-xs font-semibold text-[#FDFCFB] shadow-xs hover:bg-[#065F46]"
        >
          Run New Audit
        </Link>
      </div>

      {scans.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center">
          <p className="font-heading text-base font-semibold text-[#18181B]">
            No website audits yet
          </p>
          <p className="mt-1 text-sm text-[#52525B]">
            Run your first free website audit from the Overview page to generate a PDF report.
          </p>
          <Link
            href="/dashboard"
            className="mt-4 inline-block rounded-xl bg-[#059669] px-4 py-2 text-xs font-semibold text-[#FDFCFB]"
          >
            Go to Overview
          </Link>
        </div>
      ) : (
        <div className="surface-card overflow-x-auto rounded-2xl">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E4E4E7] bg-[#F8F7F4] font-mono text-[11px] font-semibold uppercase tracking-wider text-[#52525B]">
              <tr>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Domain</th>
                <th className="px-5 py-3.5">Health</th>
                <th className="px-5 py-3.5">Mobile</th>
                <th className="px-5 py-3.5">Desktop</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7]">
              {scans.map((scan) => (
                <tr key={scan.id} className="transition-colors hover:bg-[#F8F7F4]/80">
                  <td className="px-5 py-3.5 whitespace-nowrap font-mono text-xs text-[#52525B]">
                    {new Date(scan.created_at).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#18181B]">
                    {scan.domain}
                  </td>
                  <td className="px-5 py-3.5">
                    <SeverityPill
                      level={toSeverity(scan.overall_health)}
                      label={scan.overall_health.toUpperCase()}
                    />
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-[#18181B]">
                    {scan.mobile_score !== null ? `${scan.mobile_score}/100` : "N/A"}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-[#18181B]">
                    {scan.desktop_score !== null ? `${scan.desktop_score}/100` : "N/A"}
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedScan(scan)}
                        className="rounded-lg border border-[#E4E4E7] bg-[#F8F7F4] px-3 py-1.5 text-xs font-semibold text-[#18181B] hover:bg-[#EFECE6] cursor-pointer"
                      >
                        View Details
                      </button>
                      {isActiveShield ? (
                        <button
                          type="button"
                          onClick={() => downloadAuditPdf(scan.report_json)}
                          className="rounded-lg bg-[#09090B] dark:bg-[#FAFAFA] px-3 py-1.5 text-xs font-semibold text-[#FAFAFA] dark:text-[#09090B] hover:opacity-90 cursor-pointer"
                        >
                          Download PDF
                        </button>
                      ) : (
                        <Link
                          href="/dashboard/billing?upgrade=true"
                          className="rounded-lg border border-hairline bg-subtle px-3 py-1.5 text-xs font-semibold text-secondary hover:text-primary"
                          title="Upgrade to Weekly Shield to download PDF reports"
                        >
                          PDF Locked
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Details Modal */}
      {selectedScan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="scan-modal-title"
        >
          <div className="surface-card max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#E4E4E7] pb-4">
              <div>
                <h2 id="scan-modal-title" className="font-mono text-xl font-bold text-[#18181B]">
                  {selectedScan.domain}
                </h2>
                <p className="mt-0.5 font-mono text-xs text-[#52525B]">
                  {new Date(selectedScan.created_at).toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedScan(null)}
                className="rounded-lg border border-[#E4E4E7] bg-[#F8F7F4] px-3 py-1.5 text-xs font-semibold text-[#18181B] cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 border-b border-[#E4E4E7] py-4 sm:grid-cols-2">
              <ScoreGauge score={selectedScan.mobile_score} label="Mobile Speed" />
              <ScoreGauge score={selectedScan.desktop_score} label="Desktop Speed" />
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#DC2626]">
                  Critical Issues ({selectedScan.report_json.aiSummary.criticalIssues.length})
                </h3>
                {selectedScan.report_json.aiSummary.criticalIssues.length === 0 ? (
                  <p className="mt-1.5 text-sm text-[#065F46]">No critical issues found.</p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {selectedScan.report_json.aiSummary.criticalIssues.map((issue) => (
                      <li
                        key={issue.title}
                        className="rounded-xl border border-[#DC2626]/25 bg-[#FEF2F2]/60 p-3.5"
                      >
                        <p className="text-sm font-semibold text-[#991B1B]">{issue.title}</p>
                        <p className="mt-1 text-xs text-[#52525B]">
                          {issue.plainEnglishExplanation}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#B45309]">
                  UX &amp; Speed Warnings (
                  {selectedScan.report_json.aiSummary.uxAndSpeedWarnings.length})
                </h3>
                {selectedScan.report_json.aiSummary.uxAndSpeedWarnings.length === 0 ? (
                  <p className="mt-1.5 text-sm text-[#52525B]">No UX or speed warnings.</p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {selectedScan.report_json.aiSummary.uxAndSpeedWarnings.map((warn) => (
                      <li
                        key={warn.title}
                        className="rounded-xl border border-[#E4E4E7] bg-[#F8F7F4] p-3.5"
                      >
                        <p className="text-sm font-semibold text-[#18181B]">{warn.title}</p>
                        <p className="mt-1 text-xs text-[#52525B]">{warn.detail}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#065F46]">
                  Working Well ({selectedScan.report_json.aiSummary.workingWell.length})
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs text-[#52525B]">
                  {selectedScan.report_json.aiSummary.workingWell.map((item) => (
                    <li key={item} className="rounded-xl border border-[#E4E4E7] bg-[#F8F7F4] px-3.5 py-2.5">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
              {isActiveShield ? (
                <button
                  type="button"
                  onClick={() => downloadAuditPdf(selectedScan.report_json)}
                  className="ml-auto rounded-xl bg-[#09090B] dark:bg-[#FAFAFA] px-4 py-2 text-xs font-semibold text-[#FAFAFA] dark:text-[#09090B] cursor-pointer"
                >
                  Download PDF Report
                </button>
              ) : (
                <>
                  <Link
                    href="/dashboard/billing?upgrade=true"
                    className="text-xs font-medium text-[#059669] hover:underline"
                  >
                    Upgrade to Weekly Shield to download &amp; receive weekly PDF reports with screenshots
                  </Link>
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="rounded-xl border border-hairline bg-subtle px-4 py-2 text-xs font-semibold text-secondary opacity-75 cursor-not-allowed"
                  >
                    Download PDF (Locked)
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
