import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, requireAdminApiAuth } from "@/lib/supabase/admin";
import {
  consumeTokenBucket,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rateLimit";

const ALLOWED_STATUSES = new Set(["New", "In Review", "Resolved", "new", "resolved"]);

export async function PATCH(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const rl = consumeTokenBucket({
    key: `admin:inquiries:${ip}`,
    capacity: 15,
    refillTokensPerSecond: 1,
  });
  if (!rl.allowed) {
    return rateLimitExceededResponse(rl.retryAfterSeconds);
  }

  const auth = await requireAdminApiAuth();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = (await req.json().catch(() => null)) as {
      inquiryId?: unknown;
      status?: unknown;
    } | null;

    const inquiryId = typeof body?.inquiryId === "string" ? body.inquiryId.trim() : "";
    const rawStatus = typeof body?.status === "string" ? body.status.trim() : "";

    if (!inquiryId || !ALLOWED_STATUSES.has(rawStatus)) {
      return NextResponse.json({ error: "Invalid inquiryId or status." }, { status: 400 });
    }

    const normalizedStatus =
      rawStatus.toLowerCase() === "resolved"
        ? "resolved"
        : rawStatus.toLowerCase() === "in review"
        ? "In Review"
        : "new";

    const adminClient = createAdminClient();
    const { error } = await adminClient
      .from("inquiries")
      .update({ status: normalizedStatus })
      .eq("id", inquiryId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ updated: true, status: normalizedStatus });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update inquiry." },
      { status: 500 }
    );
  }
}
