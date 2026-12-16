import { getCachedDashboardContext } from "@/lib/supabase/profile";
import { SettingsClient } from "@/components/dashboard/SettingsClient";

export default async function SettingsPage() {
  const { user, profile } = await getCachedDashboardContext();
  if (!user || !profile) return null;

  return (
    <SettingsClient
      userId={user.id}
      userEmail={profile.email || user.email || ""}
      initialWeeklyAlerts={profile.weekly_email_alerts}
    />
  );
}
