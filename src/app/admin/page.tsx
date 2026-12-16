import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ensureUserProfile, type UserProfile } from "@/lib/supabase/profile";
import { ADMIN_EMAIL, createAdminClient } from "@/lib/supabase/admin";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import {
  AdminDashboardClient,
  type AdminInquiryRow,
} from "@/components/admin/AdminDashboardClient";

async function AdminGate() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/admin");
  }

  if (user.email?.toLowerCase() !== ADMIN_EMAIL) {
    redirect("/dashboard");
  }

  const profile = await ensureUserProfile(supabase, user);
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

  return (
    <DashboardShell
      userEmail={profile.email || user.email || ""}
      planStatus={profile.plan_status}
    >
      <AdminDashboardClient
        initialUsers={(profilesRes.data ?? []) as UserProfile[]}
        initialInquiries={(inquiriesRes.data ?? []) as AdminInquiryRow[]}
        initialTotalScans={scansCountRes.count ?? 0}
        hasServiceRoleKey={Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim())}
        initialDbError={dbError}
      />
    </DashboardShell>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-page text-sm text-secondary">
          Loading Admin Console...
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}
