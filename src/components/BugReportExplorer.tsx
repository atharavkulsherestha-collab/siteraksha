"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { AuditResponse } from "@/types/audit";

type BugCategory = "all" | "security" | "broken" | "mobile" | "cms";
type BugSeverity = "CRITICAL" | "HIGH" | "MODERATE";

interface BugEntry {
  id: string;
  category: Exclude<BugCategory, "all">;
  severity: BugSeverity;
  title: string;
  affectedUrl: string;
  fixExplanation: string;
}

const SAMPLE_BUG_REPORT: AuditResponse = {
  domain: "youtube.com",
  normalizedUrl: "https://youtube.com",
  auditedAt: "2026-12-16T07:00:00.000Z",
  httpStatus: 200,
  loadTimeMs: 1380,
  mobileOverflow: true,
  mobileScrollWidth: 428,
  mobileClientWidth: 390,
  desktopOverflow: false,
  consoleErrors: [],
  checkedLinksCount: 8,
  brokenLinks: [
    { url: "https://youtube.com/old-pricing-2024", status: 404, source: "Navigation menu" },
  ],
  spamMatches: [
    {
      keyword: "casino",
      location: "https://youtube.com/category/uncategorized/",
      snippet: "Unauthorized outbound casino link found in archive template",
    },
  ],
  granularFindings: {
    brokenImages: [
      { pageUrl: "https://youtube.com/products/", brokenCount: 2, placeholderCount: 1 },
    ],
    emptyPages: [{ url: "https://youtube.com/plans/", textLength: 48 }],
    deadNavLinks: [{ pageUrl: "https://youtube.com/", count: 3 }],
    leakedErrors: [
      {
        pageUrl: "https://youtube.com/blog/",
        matches: ["Error: No feed found", "Raw shortcode [vc_row]"],
      },
    ],
    contentQuality: [
      {
        pageUrl: "https://youtube.com/",
        duplicateBlocks: ["Get started with our automated weekly plan today"],
        outdatedYears: ["2023"],
      },
    ],
    overlappingFixedElements: 1,
  },
  pageSpeed: {
    mobile: { performance: 48, seo: 82, accessibility: 76, lcpDisplay: "4.2 s" },
    desktop: { performance: 81, seo: 88, accessibility: 84, lcpDisplay: "1.9 s" },
  },
  aiSummary: {
    overallHealth: "Critical",
    criticalIssues: [],
    uxAndSpeedWarnings: [],
    workingWell: [],
    aiGenerated: false,
  },
};

function buildBugsFromReport(report: AuditResponse): BugEntry[] {
  const bugs: BugEntry[] = [];

  report.spamMatches.forEach((m, idx) => {
    bugs.push({
      id: `spam-${idx}`,
      category: "security",
      severity: "CRITICAL",
      title: `Unauthorized SEO Spam Keyword ("${m.keyword}")`,
      affectedUrl: m.location,
      fixExplanation:
        "Remove the injected spam post, category archive, or hidden footer link immediately and update your CMS admin passwords and plugins.",
    });
  });

  report.brokenLinks.forEach((b, idx) => {
    bugs.push({
      id: `404-${idx}`,
      category: "broken",
      severity: "HIGH",
      title: `Broken Page Returning HTTP ${b.status}`,
      affectedUrl: b.url,
      fixExplanation:
        "Restore the missing page or add a 301 redirect to your active product or contact page so visitors do not hit a dead end.",
    });
  });

  const gf = report.granularFindings;
  if (gf) {
    gf.emptyPages.forEach((ep, idx) => {
      bugs.push({
        id: `empty-${idx}`,
        category: "broken",
        severity: "HIGH",
        title: `Empty / Soft 404 Page (${ep.textLength} chars)`,
        affectedUrl: ep.url,
        fixExplanation:
          "This page returns HTTP 200 but has almost no main content. Add real business details or unpublish the link from your menu.",
      });
    });

    gf.deadNavLinks.forEach((dl, idx) => {
      bugs.push({
        id: `deadlink-${idx}`,
        category: "broken",
        severity: "MODERATE",
        title: `${dl.count} Dead Navigation / CTA Link(s) (href="#")`,
        affectedUrl: dl.pageUrl,
        fixExplanation:
          "Replace placeholder href='#' links with real destination URLs so buttons and menu items actually navigate when clicked.",
      });
    });

    if (report.mobileOverflow || gf.overlappingFixedElements > 0) {
      bugs.push({
        id: "mobile-ux",
        category: "mobile",
        severity: "HIGH",
        title: report.mobileOverflow
          ? `Mobile Horizontal Overflow (${report.mobileScrollWidth}px vs ${report.mobileClientWidth}px)`
          : `${gf.overlappingFixedElements} Floating Element Overlapping Mobile Controls`,
        affectedUrl: report.normalizedUrl,
        fixExplanation:
          "Apply overflow-x-hidden or responsive container widths on 390px viewports and reposition floating chat/CTA widgets so inputs and buttons stay clickable.",
      });
    }

    gf.leakedErrors.forEach((le, idx) => {
      bugs.push({
        id: `leaked-${idx}`,
        category: "cms",
        severity: "HIGH",
        title: `Leaked CMS / Plugin Error Visible (${le.matches.join(", ")})`,
        affectedUrl: le.pageUrl,
        fixExplanation:
          "Disable or repair the broken WordPress/CMS plugin and remove raw shortcodes from published page content.",
      });
    });

    gf.brokenImages.forEach((bi, idx) => {
      bugs.push({
        id: `img-${idx}`,
        category: "cms",
        severity: "MODERATE",
        title: `Broken / Placeholder Images (${bi.brokenCount} broken, ${bi.placeholderCount} placeholder)`,
        affectedUrl: bi.pageUrl,
        fixExplanation:
          "Re-upload missing image assets and replace default placeholder.png files with optimized WebP images.",
      });
    });

    gf.contentQuality.forEach((cq, idx) => {
      bugs.push({
        id: `cq-${idx}`,
        category: "cms",
        severity: "MODERATE",
        title:
          cq.outdatedYears.length > 0
            ? `Outdated Copyright / Offer Year (${cq.outdatedYears.join(", ")})`
            : "Duplicate Consecutive Text Blocks",
        affectedUrl: cq.pageUrl,
        fixExplanation:
          "Update old year references to 2026 and remove accidental duplicate headings or paragraphs.",
      });
    });
  } else if (report.mobileOverflow) {
    bugs.push({
      id: "mobile-overflow-basic",
      category: "mobile",
      severity: "HIGH",
      title: `Mobile Horizontal Overflow (${report.mobileScrollWidth}px vs ${report.mobileClientWidth}px)`,
      affectedUrl: report.normalizedUrl,
      fixExplanation:
        "Fix wide elements extending beyond the 390px mobile screen so users do not need to scroll sideways.",
    });
  }

  return bugs;
}

const severityStyles: Record<BugSeverity, string> = {
  CRITICAL:
    "border-[#DC2626]/30 bg-[#FEF2F2] text-[#DC2626] dark:bg-[#DC2626]/15 dark:text-[#FCA5A5]",
  HIGH: "border-[#D97706]/30 bg-[#FFFBEB] text-[#B45309] dark:bg-[#D97706]/15 dark:text-[#FCD34D]",
  MODERATE:
    "border-hairline bg-subtle text-primary",
};

export function BugReportExplorer() {
  const [activeCategory, setActiveCategory] = useState<BugCategory>("all");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userReport, setUserReport] = useState<AuditResponse | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(async ({ data }) => {
      const user = data.session?.user;
      if (!user) {
        setIsLoggedIn(false);
        setLoaded(true);
        return;
      }
      setIsLoggedIn(true);
      const { data: latestScan } = await supabase
        .from("scans")
        .select("report_json")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (latestScan?.report_json) {
        setUserReport(latestScan.report_json as AuditResponse);
      }
      setLoaded(true);
    });
  }, []);

  const activeReport = userReport ?? SAMPLE_BUG_REPORT;
  const allBugs = useMemo(() => buildBugsFromReport(activeReport), [activeReport]);

  const filteredBugs = useMemo(() => {
    if (activeCategory === "all") return allBugs;
    return allBugs.filter((b) => b.category === activeCategory);
  }, [allBugs, activeCategory]);

  const counts = useMemo(
    () => ({
      all: allBugs.length,
      security: allBugs.filter((b) => b.category === "security").length,
      broken: allBugs.filter((b) => b.category === "broken").length,
      mobile: allBugs.filter((b) => b.category === "mobile").length,
      cms: allBugs.filter((b) => b.category === "cms").length,
    }),
    [allBugs]
  );

  const tabs: Array<{ id: BugCategory; label: string; count: number }> = [
    { id: "all", label: "All Bugs", count: counts.all },
    { id: "security", label: "Critical Security & Malware", count: counts.security },
    { id: "broken", label: "Broken 404 & Empty Pages", count: counts.broken },
    { id: "mobile", label: "Mobile Viewport Overlaps", count: counts.mobile },
    { id: "cms", label: "Leaked CMS & Image Errors", count: counts.cms },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#059669]">
            Live Bug Report Explorer
          </p>
          <h1 className="mt-1.5 font-heading text-3xl font-bold tracking-[-0.02em] text-primary sm:text-4xl">
            {userReport
              ? `Detected Website Bugs for ${userReport.domain}`
              : "See Every Website Bug SiteRaksha Catches"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-secondary sm:text-base">
            {userReport
              ? "Showing the categorized security, 404, mobile layout, and CMS bugs from your latest audit."
              : "Explore how SiteRaksha organizes hidden malware, empty soft-404 pages, mobile overlaps, and CMS errors with plain-English fixes."}
          </p>
        </div>

        <div className="shrink-0">
          {loaded && !isLoggedIn ? (
            <Link
              href="/login?next=/dashboard"
              className="inline-flex items-center justify-center rounded-xl bg-[#059669] px-5 py-3 text-sm font-semibold text-[#FFFFFF] shadow-xs transition-colors hover:bg-[#065F46]"
            >
              Scan Your Site to Generate Your Bug Report
            </Link>
          ) : (
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center rounded-xl bg-[#059669] px-5 py-3 text-sm font-semibold text-[#FFFFFF] shadow-xs transition-colors hover:bg-[#065F46]"
            >
              Run New Site Scan
            </Link>
          )}
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div
        className="mt-8 flex flex-wrap gap-2 border-b border-hairline pb-4"
        role="tablist"
        aria-label="Bug categories"
      >
        {tabs.map((tab) => {
          const active = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveCategory(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-150 cursor-pointer ${
                active
                  ? "border-[#059669] bg-[#059669] text-[#FFFFFF]"
                  : "border-hairline bg-surface text-secondary hover:text-primary"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                  active ? "bg-[#FFFFFF]/20 text-[#FFFFFF]" : "bg-subtle text-primary"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bug List */}
      <div className="mt-6 space-y-4">
        {filteredBugs.length === 0 ? (
          <div className="surface-card rounded-2xl p-8 text-center">
            <p className="font-heading text-base font-bold text-[#059669]">
              Zero bugs detected in this category
            </p>
            <p className="mt-1 text-sm text-secondary">
              Switch tabs above to inspect other diagnostic checks.
            </p>
          </div>
        ) : (
          filteredBugs.map((bug) => (
            <div key={bug.id} className="surface-card rounded-2xl p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <h2 className="font-heading text-base font-bold text-primary sm:text-lg">
                    {bug.title}
                  </h2>
                  <p className="font-mono text-xs text-secondary break-all">
                    Affected URL: <span className="text-primary">{bug.affectedUrl}</span>
                  </p>
                </div>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${severityStyles[bug.severity]}`}
                >
                  {bug.severity}
                </span>
              </div>
              <p className="mt-3 border-t border-hairline pt-3 text-sm leading-relaxed text-secondary">
                <strong className="text-primary">Recommended Fix:</strong> {bug.fixExplanation}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
