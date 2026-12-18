import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ensureUserProfile, isShieldActive } from "@/lib/supabase/profile";
import { validateAndNormalizeUrl } from "@/lib/audit/validateUrl";
import { crawlSiteWithPlaywright } from "@/lib/audit/crawlSite";
import { fetchPageSpeedInsights } from "@/lib/audit/pageSpeed";
import { generateAiAuditSummary } from "@/lib/audit/geminiSummary";
import {
  consumeTokenBucket,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rateLimit";
import type { AuditResponse } from "@/types/audit";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Authentication required. Please sign in to run a website audit." },
        { status: 401 }
      );
    }

    const ip = getClientIp(req.headers);
    const rl = consumeTokenBucket({
      key: `audit:${user.id}:${ip}`,
      capacity: 3,
      refillTokensPerSecond: 1 / 20,
    });
    if (!rl.allowed) {
      return rateLimitExceededResponse(rl.retryAfterSeconds);
    }

    const body = (await req.json().catch(() => null)) as { url?: unknown } | null;
    if (!body || typeof body.url !== "string") {
      return NextResponse.json(
        { error: "Please provide a valid website URL." },
        { status: 400 }
      );
    }

    const { domain, normalizedUrl } = await validateAndNormalizeUrl(body.url);
    const profile = await ensureUserProfile(supabase, user);
    const hasActiveShield = isShieldActive(profile);

    if (!hasActiveShield) {
      if (profile.free_trials_used >= 2) {
        return NextResponse.json(
          {
            error:
              "You have used all 2 free website audits. Upgrade to Weekly Shield (Rs 149 for first 2 months, then Rs 299/month) to continue.",
            code: "TRIAL_LIMIT_REACHED",
          },
          { status: 403 }
        );
      }

      const { data: domainCount, error: rpcError } = await supabase.rpc(
        "count_free_trial_domain_scans",
        { target_domain: domain }
      );

      if (rpcError) {
        return NextResponse.json(
          { error: "Could not verify domain trial eligibility. Ensure database schema is applied." },
          { status: 500 }
        );
      }

      if (typeof domainCount === "number" && domainCount >= 2) {
        return NextResponse.json(
          {
            error:
              "This domain has already been scanned 2 times on free trials across all accounts. Upgrade to Weekly Shield to continue monitoring it.",
            code: "DOMAIN_LIMIT_REACHED",
          },
          { status: 403 }
        );
      }
    }

    const [crawl, pageSpeed] = await Promise.all([
      crawlSiteWithPlaywright(normalizedUrl),
      fetchPageSpeedInsights(normalizedUrl),
    ]);

    const aiSummary = await generateAiAuditSummary({
      domain,
      httpStatus: crawl.httpStatus,
      loadTimeMs: crawl.loadTimeMs,
      mobileOverflow: crawl.mobileOverflow,
      desktopOverflow: crawl.desktopOverflow,
      consoleErrors: crawl.consoleErrors,
      checkedLinksCount: crawl.checkedLinksCount,
      brokenLinks: crawl.brokenLinks,
      spamMatches: crawl.spamMatches,
      granularFindings: crawl.granularFindings,
      pageSpeed,
    });

    const responsePayload: AuditResponse = {
      domain,
      normalizedUrl,
      auditedAt: new Date().toISOString(),
      httpStatus: crawl.httpStatus,
      loadTimeMs: crawl.loadTimeMs,
      mobileOverflow: crawl.mobileOverflow,
      mobileScrollWidth: crawl.mobileScrollWidth,
      mobileClientWidth: crawl.mobileClientWidth,
      desktopOverflow: crawl.desktopOverflow,
      consoleErrors: crawl.consoleErrors,
      checkedLinksCount: crawl.checkedLinksCount,
      brokenLinks: crawl.brokenLinks,
      spamMatches: crawl.spamMatches,
      granularFindings: crawl.granularFindings,
      pageSpeed,
      aiSummary,
      screenshots: crawl.screenshots,
    };

    const { error: insertScanError } = await supabase.from("scans").insert({
      user_id: user.id,
      domain,
      overall_health: aiSummary.overallHealth,
      mobile_score: pageSpeed.mobile.performance,
      desktop_score: pageSpeed.desktop.performance,
      report_json: responsePayload,
      is_free_trial: !hasActiveShield,
    });

    if (insertScanError) {
      return NextResponse.json(
        { error: "Audit completed, but saving the report to your account failed." },
        { status: 500 }
      );
    }

    if (!hasActiveShield) {
      await supabase
        .from("profiles")
        .update({ free_trials_used: profile.free_trials_used + 1 })
        .eq("id", user.id);
    }

    return NextResponse.json(responsePayload, { status: 200 });
  } catch (err) {
    const rawMessage =
      err instanceof Error ? err.message : "Failed to complete website audit. Please try again.";
    const isValidationError =
      rawMessage.includes("Please enter") ||
      rawMessage.includes("cannot be audited") ||
      rawMessage.includes("Could not resolve") ||
      rawMessage.includes("Only http");

    let safeMessage = rawMessage;
    if (!isValidationError) {
      const lower = rawMessage.toLowerCase();
      if (lower.includes("timeout") || lower.includes("call log")) {
        safeMessage =
          "The target website took too long to respond or blocked automated checks. Please verify the URL is online and try again.";
      } else if (lower.includes("err_name_not_resolved") || lower.includes("enotfound")) {
        safeMessage =
          "Could not reach this website domain. Please check the URL spelling and DNS settings.";
      } else if (lower.includes("err_connection_refused") || lower.includes("econnrefused")) {
        safeMessage =
          "The target server refused the connection. Please check if the website is currently online.";
      } else {
        safeMessage = "Failed to complete website audit. Please try again in a moment.";
      }
    }

    return NextResponse.json(
      { error: safeMessage },
      { status: isValidationError ? 400 : 500 }
    );
  }
}
