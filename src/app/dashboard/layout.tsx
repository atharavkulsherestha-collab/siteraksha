import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCachedDashboardContext } from "@/lib/supabase/profile";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

async function DashboardGate({ children }: { children: React.ReactNode }) {
  await connection();
  const { user, profile } = await getCachedDashboardContext();

  if (!user || !profile) {
    redirect("/login");
  }

  return (
    <DashboardShell
      userEmail={profile.email || user.email || ""}
      planStatus={profile.plan_status}
    >
      {children}
    </DashboardShell>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-page text-sm text-secondary">
          Loading SiteRaksha Workspace...
        </div>
      }
    >
      <DashboardGate>{children}</DashboardGate>
    </Suspense>
  );
}
