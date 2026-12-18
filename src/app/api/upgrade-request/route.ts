import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { createClient } from "@/lib/supabase/server";
import { ensureUserProfile } from "@/lib/supabase/profile";
import { validateAndNormalizeUrl } from "@/lib/audit/validateUrl";
import { getAdminAlertEmail, createAdminClient } from "@/lib/supabase/admin";
import {
  consumeTokenBucket,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rateLimit";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please sign in first to activate Weekly Shield." },
        { status: 401 }
      );
    }

    const ip = getClientIp(req.headers);
    const rl = consumeTokenBucket({
      key: `upgrade:${user.id}:${ip}`,
      capacity: 3,
      refillTokensPerSecond: 1 / 30,
    });
    if (!rl.allowed) {
      return rateLimitExceededResponse(rl.retryAfterSeconds);
    }

    const body = (await req.json().catch(() => null)) as {
      websiteUrl?: unknown;
      paymentReference?: unknown;
      promoCode?: unknown;
      isDemo?: unknown;
    } | null;

    const rawPromo =
      typeof body?.promoCode === "string" ? body.promoCode.trim().toUpperCase() : "";
    let validPromo: "RAKSHA20" | "LAUNCH20" | null = null;
    if (rawPromo) {
      if (rawPromo === "RAKSHA20" || rawPromo === "LAUNCH20") {
        validPromo = rawPromo;
      } else {
        return NextResponse.json(
          { error: "Invalid promo code. Supported codes: RAKSHA20 or LAUNCH20." },
          { status: 400 }
        );
      }
    }
    const payableAmount = validPromo ? 119 : 149;

    const isDemo = body?.isDemo === true;
    if (isDemo && process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { error: "Demo activation is disabled in production." },
        { status: 403 }
      );
    }

    const rawWebsite = typeof body?.websiteUrl === "string" ? body.websiteUrl.trim() : "";
    const targetInput = rawWebsite || (isDemo ? "youtube.com" : "");

    if (!targetInput) {
      return NextResponse.json(
        { error: "Please enter the website URL you want to monitor." },
        { status: 400 }
      );
    }

    const paymentRef =
      typeof body?.paymentReference === "string" ? body.paymentReference.trim() : "";

    if (!isDemo && !/^[A-Za-z0-9_-]{6,40}$/.test(paymentRef)) {
      return NextResponse.json(
        {
          error:
            "Please enter a valid UPI Transaction ID / UTR (6 to 40 alphanumeric characters).",
        },
        { status: 400 }
      );
    }

    const { domain } = await validateAndNormalizeUrl(targetInput);
    await ensureUserProfile(supabase, user);
    const adminClient = createAdminClient();

    if (isDemo) {
      const expiresAt = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString();
      const { error: updateError } = await adminClient
        .from("profiles")
        .update({
          plan_status: "active_shield",
          plan_expires_at: expiresAt,
          monitored_domain: domain,
          utr_reference: "DEMO_INSTANT_ACTIVATION",
        })
        .eq("id", user.id);

      if (updateError) {
        return NextResponse.json(
          { error: "Could not activate Weekly Shield on your profile. Please try again." },
          { status: 500 }
        );
      }

      return NextResponse.json(
        {
          activated: true,
          pendingVerification: false,
          plan_status: "active_shield",
          plan_expires_at: expiresAt,
          monitoredDomain: domain,
          paymentReference: "DEMO_INSTANT_ACTIVATION",
        },
        { status: 200 }
      );
    }

    // Real UPI UTR submission -> pending_verification + notify founder
    let { error: pendingError } = await adminClient
      .from("profiles")
      .update({
        plan_status: "pending_verification",
        utr_reference: paymentRef,
        monitored_domain: domain,
        promo_code: validPromo,
      })
      .eq("id", user.id);

    if (pendingError && pendingError.message.toLowerCase().includes("promo_code")) {
      const retry = await adminClient
        .from("profiles")
        .update({
          plan_status: "pending_verification",
          utr_reference: paymentRef,
          monitored_domain: domain,
        })
        .eq("id", user.id);
      pendingError = retry.error;
    }

    if (pendingError) {
      return NextResponse.json(
        { error: "Could not save your UPI payment reference. Please try again." },
        { status: 500 }
      );
    }

    const adminAlertEmail = getAdminAlertEmail();
    const resendKey = process.env.RESEND_API_KEY?.trim();
    const origin = new URL(req.url).origin;
    if (resendKey) {
      try {
        const resend = new Resend(resendKey);
        await resend.emails.send({
          from: "SiteRaksha Billing <onboarding@resend.dev>",
          to: [adminAlertEmail],
          subject: `[PAYMENT APPROVAL] Weekly Shield UTR from ${user.email} (${domain})`,
          text: [
            `A user submitted a UPI UTR for Weekly Shield (Payable: ₹${payableAmount} / 2 months).`,
            "",
            `User Email: ${user.email}`,
            `Monitored Domain: ${domain}`,
            `Promo Code Applied: ${validPromo || "None"}`,
            `Payable Amount: ₹${payableAmount}`,
            `UPI Reference / UTR: ${paymentRef}`,
            "",
            `Approve in Admin Dashboard: ${origin}/admin`,
          ].join("\n"),
        });
      } catch {
        // Non-fatal if email fails
      }
    } else {
      console.info(
        `[SiteRaksha Payment Alert Fallback] To: ${adminAlertEmail} | User: ${user.email} | Domain: ${domain} | Promo: ${validPromo || "None"} | Amount: ₹${payableAmount} | UTR: ${paymentRef}`
      );
    }

    return NextResponse.json(
      {
        activated: false,
        pendingVerification: true,
        plan_status: "pending_verification",
        monitoredDomain: domain,
        paymentReference: paymentRef,
        promoCode: validPromo,
        payableAmount,
      },
      { status: 200 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to process upgrade request.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
