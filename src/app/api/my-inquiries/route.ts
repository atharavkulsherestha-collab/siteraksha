import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user || !user.email) {
      return NextResponse.json({ inquiries: [] }, { status: 200 });
    }

    const adminClient = createAdminClient();
    const { data, error } = await adminClient
      .from("inquiries")
      .select("id, name, email, subject, website_url, message, status, created_at")
      .ilike("email", user.email.trim())
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      return NextResponse.json(
        { error: error.message, inquiries: [] },
        { status: 500 }
      );
    }

    return NextResponse.json({ inquiries: data ?? [] }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load inquiries.", inquiries: [] },
      { status: 500 }
    );
  }
}
