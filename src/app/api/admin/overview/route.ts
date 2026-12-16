import { NextResponse } from "next/server";
import { createAdminClient, requireAdminApiAuth } from "@/lib/supabase/admin";

export async function GET() {
  const auth = await requireAdminApiAuth();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const adminClient = createAdminClient();
    const [profilesRes, inquiriesRes, scansCountRes] = await Promise.all([
      adminClient.from("profiles").select("*").order("created_at", { ascending: false }).limit(200),
      adminClient.from("inquiries").select("*").order("created_at", { ascending: false }).limit(200),
      adminClient.from("scans").select("id", { count: "exact", head: true }),
    ]);

    const dbError =
      profilesRes.error?.message ||
      inquiriesRes.error?.message ||
      scansCountRes.error?.message ||
      null;

    return NextResponse.json({
      users: profilesRes.data ?? [],
      inquiries: inquiriesRes.data ?? [],
      totalScans: scansCountRes.count ?? 0,
      hasServiceRoleKey: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()),
      dbError,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to refresh admin data." },
      { status: 500 }
    );
  }
}
