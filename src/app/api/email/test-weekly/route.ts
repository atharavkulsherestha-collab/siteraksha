import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sendWeeklyAuditEmail } from "@/lib/email/sendAuditEmail";
import type { AuditResponse } from "@/types/audit";

const FALLBACK_TEST_REPORT: AuditResponse = {
  domain: "youtube.com",
  normalizedUrl: "https://youtube.com",
  auditedAt: new Date().toISOString(),
  httpStatus: 200,
  loadTimeMs: 1120,
  mobileOverflow: false,
  mobileScrollWidth: 390,
  mobileClientWidth: 390,
  desktopOverflow: false,
  consoleErrors: [],
  checkedLinksCount: 15,
  brokenLinks: [],
  spamMatches: [],
  pageSpeed: {
    mobile: { performance: 76, seo: 92, accessibility: 88, lcpDisplay: "2.3 s" },
    desktop: { performance: 91, seo: 94, accessibility: 90, lcpDisplay: "1.2 s" },
  },
  aiSummary: {
    overallHealth: "Healthy",
    criticalIssues: [],
    uxAndSpeedWarnings: [],
    workingWell: [
      "Homepage responded cleanly with HTTP 200.",
      "Zero broken 404 links or spam keywords were detected.",
    ],
    aiGenerated: false,
  },
};

export async function POST() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user || !user.email) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { data: latestScan } = await supabase
      .from("scans")
      .select("report_json")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const report: AuditResponse =
      (latestScan?.report_json as AuditResponse | undefined) ?? FALLBACK_TEST_REPORT;

    const result = await sendWeeklyAuditEmail(user.email, report);

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to send test email." },
      { status: 500 }
    );
  }
}
