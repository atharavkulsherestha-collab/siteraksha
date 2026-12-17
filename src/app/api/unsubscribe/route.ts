import { NextRequest, NextResponse } from "next/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { getSupabaseEnv } from "@/lib/supabase/config";
import { verifyUnsubscribeToken } from "@/lib/unsubscribeToken";

export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get("email")?.trim().toLowerCase();
  const token = req.nextUrl.searchParams.get("token")?.trim() || "";

  if (!email || !email.includes("@") || !token || !verifyUnsubscribeToken(email, token)) {
    return new NextResponse(
      `<!DOCTYPE html><html lang="en"><body style="font-family:sans-serif;padding:40px;background:#FAFAFA;color:#09090B;"><h1>Invalid Unsubscribe Link</h1><p>This unsubscribe link is invalid or has expired.</p></body></html>`,
      { status: 400, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }

  try {
    const { url } = getSupabaseEnv();
    const serviceKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

    if (serviceKey) {
      const supabase = createSupabaseAdmin(url, serviceKey);
      await supabase
        .from("profiles")
        .update({
          marketing_opt_in: false,
          unsubscribed_at: new Date().toISOString(),
        })
        .eq("email", email);
    }

    return new NextResponse(
      `<!DOCTYPE html>
      <html lang="en">
        <head><meta charset="utf-8" /><title>Unsubscribed | SiteRaksha</title></head>
        <body style="font-family:system-ui,sans-serif;background:#FAFAFA;color:#09090B;padding:48px 20px;">
          <div style="max-width:480px;margin:0 auto;background:#FFFFFF;border:1px solid #E4E4E7;border-radius:16px;padding:32px;">
            <h1 style="font-size:20px;margin:0 0 12px;">You are unsubscribed</h1>
            <p style="font-size:14px;color:#52525B;line-height:1.6;">
              <strong>${email.replace(/[<>&"']/g, "")}</strong> has been opted out of SiteRaksha promotional emails in accordance with the DPDP Act, 2023.
            </p>
            <p style="margin-top:20px;">
              <a href="/" style="color:#059669;font-size:14px;font-weight:600;text-decoration:none;">Return to SiteRaksha</a>
            </p>
          </div>
        </body>
      </html>`,
      { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  } catch {
    return new NextResponse(
      `<!DOCTYPE html><html lang="en"><body style="font-family:sans-serif;padding:40px;"><h1>Unsubscribe Processed</h1><p>Please contact creatorbridge17@gmail.com if you continue receiving promotional emails.</p></body></html>`,
      { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }
}
