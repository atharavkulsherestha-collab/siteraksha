import { GoogleGenerativeAI } from "@google/generative-ai";
import type {
  AiAuditSummary,
  BrokenLinkItem,
  GranularUxFindings,
  PageSpeedScores,
  SpamMatchItem,
} from "@/types/audit";

interface RawFindingsInput {
  domain: string;
  httpStatus: number;
  loadTimeMs: number;
  mobileOverflow: boolean;
  desktopOverflow: boolean;
  consoleErrors: string[];
  checkedLinksCount: number;
  brokenLinks: BrokenLinkItem[];
  spamMatches: SpamMatchItem[];
  granularFindings?: GranularUxFindings;
  pageSpeed: {
    mobile: PageSpeedScores;
    desktop: PageSpeedScores;
  };
}

function stripEmDashes(text: string): string {
  return text.replace(/\u2014/g, ", ").replace(/--/g, "-");
}

function sanitizeSummary(summary: AiAuditSummary): AiAuditSummary {
  return {
    overallHealth: summary.overallHealth,
    criticalIssues: summary.criticalIssues.map((item) => ({
      title: stripEmDashes(item.title),
      impact: stripEmDashes(item.impact),
      plainEnglishExplanation: stripEmDashes(item.plainEnglishExplanation),
    })),
    uxAndSpeedWarnings: summary.uxAndSpeedWarnings.map((item) => ({
      title: stripEmDashes(item.title),
      detail: stripEmDashes(item.detail),
    })),
    workingWell: summary.workingWell.map(stripEmDashes),
    aiGenerated: summary.aiGenerated,
  };
}

function buildFallbackSummary(raw: RawFindingsInput): AiAuditSummary {
  const criticalIssues: AiAuditSummary["criticalIssues"] = [];
  const uxAndSpeedWarnings: AiAuditSummary["uxAndSpeedWarnings"] = [];
  const workingWell: string[] = [];

  if (raw.spamMatches.length > 0) {
    const offendingSummary = raw.spamMatches
      .slice(0, 5)
      .map((m) => `${m.keyword} on ${m.location}`)
      .join("; ");
    criticalIssues.push({
      title: "Unauthorized SEO Spam / Casino Keywords Detected",
      impact: "High Risk",
      plainEnglishExplanation: `Found ${raw.spamMatches.length} unauthorized spam match(es): ${offendingSummary}. Review and clean these exact pages immediately so search engines do not penalize your domain.`,
    });
  } else {
    workingWell.push("No hidden casino, betting, or gambling spam keywords were detected.");
  }

  if (raw.brokenLinks.length > 0) {
    criticalIssues.push({
      title: `${raw.brokenLinks.length} Broken 404 Link(s) Found`,
      impact: "Customer Drop-off",
      plainEnglishExplanation:
        "Visitors clicking broken links land on error pages instead of your products or contact details. Ask your developer to fix or redirect these URLs.",
    });
  } else {
    workingWell.push(
      `Checked ${raw.checkedLinksCount} internal links with zero 404 broken pages found.`
    );
  }

  if (raw.httpStatus >= 400 || raw.httpStatus === 0) {
    criticalIssues.push({
      title: `Website Returned HTTP ${raw.httpStatus || "Error"}`,
      impact: "Site Unavailable",
      plainEnglishExplanation:
        "Your homepage did not respond with a healthy HTTP 200 status. Customers and search engines may see an error page.",
    });
  } else {
    workingWell.push(`Homepage responded cleanly with HTTP ${raw.httpStatus}.`);
  }

  if (raw.mobileOverflow) {
    uxAndSpeedWarnings.push({
      title: "Horizontal Overflow on Mobile Screens",
      detail:
        "Some page elements extend wider than a 390px mobile screen, forcing users to scroll sideways.",
    });
  } else {
    workingWell.push("Mobile layout fits cleanly within a 390px phone screen with no sideways scroll.");
  }

  if (raw.pageSpeed.mobile.performance !== null && raw.pageSpeed.mobile.performance < 60) {
    uxAndSpeedWarnings.push({
      title: `Slow Mobile Speed Score (${raw.pageSpeed.mobile.performance}/100)`,
      detail:
        "Your site takes longer than ideal to load on mobile connections. Compressing large images and deferring unused scripts can improve conversions.",
    });
  } else if (raw.pageSpeed.mobile.performance !== null) {
    workingWell.push(
      `Mobile performance score is ${raw.pageSpeed.mobile.performance}/100.`
    );
  }

  if (raw.consoleErrors.length > 0) {
    uxAndSpeedWarnings.push({
      title: `${raw.consoleErrors.length} Browser Console Error(s)`,
      detail:
        "JavaScript errors were recorded while loading your homepage, which can break buttons or forms for some visitors.",
    });
  } else {
    workingWell.push("Zero JavaScript runtime errors detected during page load.");
  }

  const gf = raw.granularFindings;
  if (gf) {
    if (gf.brokenImages.length > 0) {
      const summary = gf.brokenImages
        .map(
          (i) =>
            `${i.pageUrl} (${i.brokenCount} broken, ${i.placeholderCount} placeholder)`
        )
        .join("; ");
      uxAndSpeedWarnings.push({
        title: "Broken or Placeholder Images Detected",
        detail: `Found unrendered or placeholder images on: ${summary}.`,
      });
    }
    if (gf.emptyPages.length > 0) {
      uxAndSpeedWarnings.push({
        title: `Empty / Blank Pages (Soft 404s) Found (${gf.emptyPages.length})`,
        detail: `Pages returned HTTP 200 but have fewer than 120 characters of main content: ${gf.emptyPages
          .map((p) => `${p.url} (${p.textLength} chars)`)
          .join(", ")}.`,
      });
    }
    if (gf.deadNavLinks.length > 0) {
      uxAndSpeedWarnings.push({
        title: "Dead Navigation / CTA Links (href='#')",
        detail: `Found unlinked buttons or navigation items on: ${gf.deadNavLinks
          .map((d) => `${d.pageUrl} (${d.count} dead link(s))`)
          .join(", ")}.`,
      });
    }
    if (gf.leakedErrors.length > 0) {
      criticalIssues.push({
        title: "Leaked Plugin Errors or Raw Shortcodes Visible to Visitors",
        impact: "Broken Functionality",
        plainEnglishExplanation: `Visitors can see raw CMS errors or shortcodes on: ${gf.leakedErrors
          .map((e) => `${e.pageUrl} (${e.matches.join(", ")})`)
          .join("; ")}.`,
      });
    }
    if (gf.contentQuality.length > 0) {
      uxAndSpeedWarnings.push({
        title: "Duplicate Content Blocks or Outdated Years",
        detail: `Detected repeated text blocks or outdated years (2021-2024) on: ${gf.contentQuality
          .map((c) => c.pageUrl)
          .join(", ")}.`,
      });
    }
    if (gf.overlappingFixedElements > 0) {
      uxAndSpeedWarnings.push({
        title: "Floating Mobile Element Overlaps Inputs or Buttons",
        detail: `Detected ${gf.overlappingFixedElements} fixed floating widget(s) overlapping clickable controls on a 390x844 mobile viewport.`,
      });
    }
  }

  let overallHealth: AiAuditSummary["overallHealth"] = "Healthy";
  if (criticalIssues.length > 0) {
    overallHealth = "Critical";
  } else if (uxAndSpeedWarnings.length > 0) {
    overallHealth = "Needs Attention";
  }

  return sanitizeSummary({
    overallHealth,
    criticalIssues,
    uxAndSpeedWarnings,
    workingWell,
    aiGenerated: false,
  });
}

export async function generateAiAuditSummary(raw: RawFindingsInput): Promise<AiAuditSummary> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return buildFallbackSummary(raw);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const prompt = `You are SiteRaksha's senior website auditor explaining technical findings to an Indian small business owner in plain, clear English.
Analyze the following raw audit JSON for "${raw.domain}" and return ONLY valid JSON matching this exact schema:
{
  "overallHealth": "Healthy" | "Needs Attention" | "Critical",
  "criticalIssues": [{ "title": string, "impact": string, "plainEnglishExplanation": string }],
  "uxAndSpeedWarnings": [{ "title": string, "detail": string }],
  "workingWell": [string]
}

Strict rules:
- Use plain, non-technical English that a business owner can share with their web developer.
- NEVER use em-dashes (—) anywhere in any string. Use commas or colons instead.
- Always include the exact offending page URLs (from spamMatches.location, brokenLinks.url, and granularFindings) in criticalIssues and uxAndSpeedWarnings when present.
- Include any detected broken/placeholder images, empty/blank soft-404 pages, dead href="#" links, leaked plugin errors/shortcodes, duplicate blocks, outdated years, and overlapping mobile elements.
- Base every item strictly on the provided JSON data. Do not invent issues not present in the data.

Raw audit data:
${JSON.stringify(raw, null, 2)}`;

    const result = await Promise.race([
      model.generateContent(prompt),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Gemini request timed out")), 5000)
      ),
    ]);
    const text = result.response.text();
    const parsed = JSON.parse(text) as Omit<AiAuditSummary, "aiGenerated">;

    if (
      !parsed ||
      !["Healthy", "Needs Attention", "Critical"].includes(parsed.overallHealth) ||
      !Array.isArray(parsed.criticalIssues) ||
      !Array.isArray(parsed.uxAndSpeedWarnings) ||
      !Array.isArray(parsed.workingWell)
    ) {
      return buildFallbackSummary(raw);
    }

    return sanitizeSummary({
      ...parsed,
      aiGenerated: true,
    });
  } catch {
    return buildFallbackSummary(raw);
  }
}
