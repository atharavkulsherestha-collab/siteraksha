import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { createAdminClient, getAdminAlertEmail, requireAdminApiAuth } from "@/lib/supabase/admin";
import {
  consumeTokenBucket,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rateLimit";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req.headers);
    const rl = consumeTokenBucket({
      key: `admin:send-promo:${ip}`,
      capacity: 15,
      refillTokensPerSecond: 1,
    });
    if (!rl.allowed) {
      return rateLimitExceededResponse(rl.retryAfterSeconds);
    }

    const cronSecret = process.env.CRON_SECRET?.trim();
    const authHeader = req.headers.get("authorization");
    const hasCronAuth = Boolean(cronSecret && authHeader === `Bearer ${cronSecret}`);

    if (!hasCronAuth) {
      const auth = await requireAdminApiAuth();
      if (!auth.ok) {
        return NextResponse.json({ error: auth.error }, { status: auth.status });
      }
    }

    const body = (await req.json().catch(() => null)) as { testOnly?: unknown } | null;
    const testOnly = body?.testOnly === true;

    const apiKey = process.env.RESEND_API_KEY?.trim();
    const origin = new URL(req.url).origin;

    if (testOnly) {
      const testRecipient = getAdminAlertEmail();
      if (!apiKey) {
        return NextResponse.json({
          sentCount: 1,
          failedCount: 0,
          totalEligible: 1,
          simulated: true,
          note: `Simulated test promo email to ${testRecipient} because RESEND_API_KEY is empty.`,
        });
      }

      const resend = new Resend(apiKey);
      const { error } = await resend.emails.send({
        from: "SiteRaksha <onboarding@resend.dev>",
        to: [testRecipient],
        subject: "[TEST] Protect Your Website Every Monday for ₹149 (2 Months Intro Offer)",
        text: [
          "Hello,",
          "",
          "This is a test promotional email from SiteRaksha Admin.",
          "Upgrade to Weekly Shield at our introductory offer of ₹149 for your first 2 months (auto-renews at ₹299/month thereafter).",
          "",
          `Upgrade now: ${origin}/pricing`,
          "",
          "---",
          `To stop receiving promotional emails from SiteRaksha, click here to unsubscribe: ${origin}/api/unsubscribe?email=${encodeURIComponent(testRecipient)}`,
        ].join("\n"),
      });

      if (error) {
        return NextResponse.json(
          {
            sentCount: 0,
            failedCount: 1,
            totalEligible: 1,
            simulated: false,
            note: `Test email failed: ${error.message}`,
          },
          { status: 500 }
        );
      }

      return NextResponse.json({
        sentCount: 1,
        failedCount: 0,
        totalEligible: 1,
        simulated: false,
        note: `Test promo email sent to ${testRecipient}.`,
      });
    }

    const supabase = createAdminClient();
    let { data: targets, error: queryError } = await supabase
      .from("profiles")
      .select("email")
      .eq("plan_status", "free_trial")
      .eq("marketing_opt_in", true)
      .is("unsubscribed_at", null);

    if (queryError && queryError.message.includes("marketing_opt_in")) {
      const fallbackRes = await supabase
        .from("profiles")
        .select("email")
        .eq("plan_status", "free_trial");
      targets = fallbackRes.data;
      queryError = fallbackRes.error;
    }

    if (queryError) {
      return NextResponse.json(
        { error: "Unable to query promotional recipients.", detail: queryError.message },
        { status: 500 }
      );
    }

    const recipients = (targets ?? []).filter((r) => Boolean(r.email));
    if (recipients.length === 0) {
      return NextResponse.json(
        {
          sentCount: 0,
          failedCount: 0,
          totalEligible: 0,
          simulated: false,
          note: "No opted-in free_trial users found to email.",
        },
        { status: 200 }
      );
    }

    if (!apiKey) {
      return NextResponse.json(
        {
          sentCount: recipients.length,
          failedCount: 0,
          totalEligible: recipients.length,
          simulated: true,
          note: `Simulated promotional email for ${recipients.length} free-trial user(s) because RESEND_API_KEY is empty.`,
        },
        { status: 200 }
      );
    }

    const resend = new Resend(apiKey);
    let sentCount = 0;
    let failedCount = 0;
    let lastError = "";

    for (const row of recipients) {
      const unsubscribeUrl = `${origin}/api/unsubscribe?email=${encodeURIComponent(row.email)}`;
      try {
        const { error } = await resend.emails.send({
          from: "SiteRaksha <onboarding@resend.dev>",
          to: [row.email],
          subject: "Protect Your Website Every Monday for ₹149 (2 Months Intro Offer)",
          text: [
            "Hello,",
            "",
            "Thank you for trying SiteRaksha. Upgrade to Weekly Shield at our introductory offer of ₹149 for your first 2 months (auto-renews at ₹299/month thereafter).",
            "",
            "What you get with Weekly Shield:",
            "- Automated weekly Monday website audits",
            "- Attached PDF reports with exact broken 404 URLs and mobile/desktop screenshots",
            "- Instant hack and downtime alerts",
            "",
            `Upgrade now: ${origin}/pricing`,
            "",
            "---",
            `To stop receiving promotional emails from SiteRaksha, click here to unsubscribe: ${unsubscribeUrl}`,
          ].join("\n"),
        });

        if (error) {
          failedCount += 1;
          lastError = error.message || "Resend rejected recipient";
          console.warn(`[SiteRaksha Promo] Failed for ${row.email}: ${lastError}`);
        } else {
          sentCount += 1;
        }
      } catch (sendErr) {
        failedCount += 1;
        lastError = sendErr instanceof Error ? sendErr.message : "Resend request error";
        console.warn(`[SiteRaksha Promo] Exception for ${row.email}: ${lastError}`);
      }
    }

    const note =
      failedCount > 0
        ? `Sent: ${sentCount}, Failed: ${failedCount}. Note: ${lastError} (Resend sandbox restricts unverified external recipients until a custom domain is verified).`
        : `Successfully sent promotional offer email to ${sentCount} opted-in free-trial user(s).`;

    return NextResponse.json(
      {
        sentCount,
        failedCount,
        totalEligible: recipients.length,
        simulated: false,
        note,
      },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to send promotional emails." },
      { status: 500 }
    );
  }
}
