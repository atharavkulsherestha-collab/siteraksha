import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { createAdminClient, getAdminAlertEmail } from "@/lib/supabase/admin";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req.headers);
    const rl = checkRateLimit(`contact:${ip}`, 5, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many submissions. Please wait a minute and try again." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const body = (await req.json().catch(() => null)) as {
      name?: unknown;
      email?: unknown;
      subject?: unknown;
      websiteUrl?: unknown;
      category?: unknown;
      severity?: unknown;
      message?: unknown;
      consent?: unknown;
      website_hp?: unknown;
    } | null;

    // Honeypot bot trap
    if (typeof body?.website_hp === "string" && body.website_hp.trim().length > 0) {
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const websiteUrl = typeof body?.websiteUrl === "string" ? body.websiteUrl.trim() : "";
    const category = typeof body?.category === "string" ? body.category.trim() : "";
    const severity = typeof body?.severity === "string" ? body.severity.trim() : "";
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    const consent = body?.consent === true;

    if (!name || !email || !email.includes("@") || !message) {
      return NextResponse.json(
        { error: "Please fill in your name, a valid email address, and description." },
        { status: 400 }
      );
    }

    if (!consent) {
      return NextResponse.json(
        {
          error:
            "Please accept the DPDP consent checkbox to acknowledge how we process your report.",
        },
        { status: 400 }
      );
    }

    const rawSubject = typeof body?.subject === "string" ? body.subject.trim() : "";
    const subject =
      rawSubject ||
      (category && severity
        ? `[BUG REPORT - ${category} - ${severity}]`
        : "General Support Inquiry");

    const adminClient = createAdminClient();
    const { data: insertedRow, error: dbError } = await adminClient
      .from("inquiries")
      .insert({
        name,
        email,
        subject,
        website_url: websiteUrl || null,
        message,
        status: "new",
      })
      .select("id, created_at, status")
      .maybeSingle();

    if (dbError) {
      console.error("[SiteRaksha /api/contact DB Error]:", dbError.message);
      return NextResponse.json(
        { error: `Failed to save report to database: ${dbError.message}` },
        { status: 500 }
      );
    }

    const adminAlertEmail = getAdminAlertEmail();
    const resendKey = process.env.RESEND_API_KEY?.trim();
    let emailSent = false;

    if (resendKey) {
      try {
        const resend = new Resend(resendKey);
        const { error: mailError } = await resend.emails.send({
          from: "SiteRaksha Portal <onboarding@resend.dev>",
          to: [adminAlertEmail],
          replyTo: email,
          subject,
          text: [
            `New Submission: ${subject}`,
            `From: ${name} (${email})`,
            websiteUrl ? `Affected URL: ${websiteUrl}` : null,
            category ? `Category: ${category}` : null,
            severity ? `Severity: ${severity}` : null,
            "",
            "Description & Steps:",
            message,
          ]
            .filter(Boolean)
            .join("\n"),
        });
        if (!mailError) {
          emailSent = true;
        }
      } catch {
        // Non-fatal if email delivery fails
      }
    } else {
      console.info(
        `[SiteRaksha Email Fallback] To: ${adminAlertEmail} | Subject: ${subject} | From: ${name} <${email}>`
      );
    }

    return NextResponse.json(
      {
        submitted: true,
        subject,
        savedToDb: true,
        inquiry: insertedRow ?? null,
        emailSent,
      },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit report." },
      { status: 500 }
    );
  }
}
