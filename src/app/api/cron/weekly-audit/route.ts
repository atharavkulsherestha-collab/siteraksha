import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { validateAndNormalizeUrl } from "@/lib/audit/validateUrl";
import { crawlSiteWithPlaywright } from "@/lib/audit/crawlSite";
import { fetchPageSpeedInsights } from "@/lib/audit/pageSpeed";
import { generateAiAuditSummary } from "@/lib/audit/geminiSummary";
import { sendWeeklyAuditEmail } from "@/lib/email/sendAuditEmail";
import { timingSafeSecretMatch } from "@/lib/unsubscribeToken";
import type { AuditResponse } from "@/types/audit";

export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET?.trim() || "";
  const authHeader = req.headers.get("authorization") || "";

  if (!cronSecret || !timingSafeSecretMatch(authHeader, `Bearer ${cronSecret}`)) {
    return NextResponse.json({ error: "Unauthorized cron invocation." }, { status: 401 });
  }

  try {
    const supabase = createAdminClient();

    const { data: subscribers, error: subError } = await supabase
      .from("profiles")
      .select("id, email, plan_status, plan_expires_at, weekly_email_alerts")
      .eq("plan_status", "active_shield")
      .eq("weekly_email_alerts", true);

    if (subError) {
      return NextResponse.json(
        { error: "Unable to query active subscribers.", detail: subError.message },
        { status: 500 }
      );
    }

    const activeSubscribers = (subscribers ?? []).filter(
      (sub) => !sub.plan_expires_at || new Date(sub.plan_expires_at).getTime() > Date.now()
    );

    const results: Array<{ email: string; domain: string; status: string }> = [];

    for (const sub of activeSubscribers) {
      const { data: lastScan } = await supabase
        .from("scans")
        .select("domain")
        .eq("user_id", sub.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!lastScan?.domain || !sub.email) {
        continue;
      }

      try {
        const { domain, normalizedUrl } = await validateAndNormalizeUrl(lastScan.domain);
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

        const report: AuditResponse = {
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

        await supabase.from("scans").insert({
          user_id: sub.id,
          domain,
          overall_health: aiSummary.overallHealth,
          mobile_score: pageSpeed.mobile.performance,
          desktop_score: pageSpeed.desktop.performance,
          report_json: report,
          is_free_trial: false,
        });

        const emailRes = await sendWeeklyAuditEmail(sub.email, report);
        results.push({
          email: sub.email,
          domain,
          status: emailRes.simulated ? "simulated" : "sent",
        });
      } catch (err) {
        results.push({
          email: sub.email,
          domain: lastScan.domain,
          status: err instanceof Error ? `error: ${err.message}` : "error",
        });
      }
    }

    return NextResponse.json(
      {
        processed: results.length,
        results,
      },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Weekly cron failed." },
      { status: 500 }
    );
  }
}
