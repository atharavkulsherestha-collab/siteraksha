import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, requireAdminApiAuth } from "@/lib/supabase/admin";
import {
  consumeTokenBucket,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rateLimit";

async function handleUserPlanUpdate(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const rl = consumeTokenBucket({
    key: `admin:users:${ip}`,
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
      userId?: unknown;
      action?: unknown;
    } | null;

    const userId = typeof body?.userId === "string" ? body.userId.trim() : "";
    const action = body?.action;

    if (!userId || (action !== "approve" && action !== "reset")) {
      return NextResponse.json(
        { error: "Invalid userId or action (expected 'approve' or 'reset')." },
        { status: 400 }
      );
    }

    const adminClient = createAdminClient();

    if (action === "approve") {
      const expiresAt = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString();
      const { error } = await adminClient
        .from("profiles")
        .update({
          plan_status: "active_shield",
          plan_expires_at: expiresAt,
        })
        .eq("id", userId);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json({
        updated: true,
        plan_status: "active_shield",
        plan_expires_at: expiresAt,
      });
    }

    const { error } = await adminClient
      .from("profiles")
      .update({
        plan_status: "free_trial",
        plan_expires_at: null,
        free_trials_used: 0,
      })
      .eq("id", userId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({
      updated: true,
      plan_status: "free_trial",
      plan_expires_at: null,
      free_trials_used: 0,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update user plan." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  return handleUserPlanUpdate(req);
}

export async function POST(req: NextRequest) {
  return handleUserPlanUpdate(req);
}
