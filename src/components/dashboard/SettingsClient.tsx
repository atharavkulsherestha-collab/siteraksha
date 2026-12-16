"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface SettingsClientProps {
  userId: string;
  userEmail: string;
  initialWeeklyAlerts: boolean;
}

export function SettingsClient({
  userId,
  userEmail,
  initialWeeklyAlerts,
}: SettingsClientProps) {
  const router = useRouter();
  const [weeklyAlerts, setWeeklyAlerts] = useState(initialWeeklyAlerts);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [sendingTestEmail, setSendingTestEmail] = useState(false);
  const [testEmailMsg, setTestEmailMsg] = useState<string | null>(null);
  const [sendingPromo, setSendingPromo] = useState(false);
  const [promoMsg, setPromoMsg] = useState<string | null>(null);

  const isAdmin = userEmail.toLowerCase() === "creatorbridge17@gmail.com";

  const handleToggleAlerts = async () => {
    const nextVal = !weeklyAlerts;
    setWeeklyAlerts(nextVal);
    setSaving(true);
    setStatusMsg(null);

    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({ weekly_email_alerts: nextVal })
      .eq("id", userId);

    setSaving(false);
    if (error) {
      setWeeklyAlerts(!nextVal);
      setStatusMsg("Could not save preference. Please try again.");
    } else {
      setStatusMsg("Email alert preference saved.");
      router.refresh();
    }
  };

  const handleSendTestEmail = async () => {
    setSendingTestEmail(true);
    setTestEmailMsg(null);
    try {
      const res = await fetch("/api/email/test-weekly", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setTestEmailMsg(data?.error || "Could not send test email.");
        return;
      }
      setTestEmailMsg(
        data.simulated
          ? `Test PDF report generated for ${data.recipient} (Resend simulated because RESEND_API_KEY is empty in .env.local).`
          : `Test weekly PDF report sent to ${data.recipient}.`
      );
    } catch {
      setTestEmailMsg("Network error while sending test email.");
    } finally {
      setSendingTestEmail(false);
    }
  };

  const handleSendPromo = async () => {
    setSendingPromo(true);
    setPromoMsg(null);
    try {
      const res = await fetch("/api/admin/send-promo", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setPromoMsg(data?.error || "Could not send promotional emails.");
        return;
      }
      setPromoMsg(
        data.simulated
          ? data.message
          : `Sent promotional offer email to ${data.sentCount} opted-in free-trial user(s).`
      );
    } catch {
      setPromoMsg("Network error while sending promotional emails.");
    } finally {
      setSendingPromo(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">
          Account &amp; Alerts
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-[#18181B]">
          Profile &amp; Notification Settings
        </h1>
      </div>

      {/* Gmail Profile Details */}
      <div className="surface-card rounded-2xl p-6">
        <h2 className="font-heading text-base font-bold text-[#18181B]">Account Details</h2>
        <div className="mt-4">
          <p className="text-xs font-medium text-[#52525B]">Registered Email (Gmail)</p>
          <p className="mt-1 text-sm font-semibold text-[#18181B]">{userEmail}</p>
        </div>
      </div>

      {/* Weekly Email Report Toggle + Test Email */}
      <div className="surface-card rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-base font-bold text-[#18181B]">
              Weekly Monday Email Reports
            </h2>
            <p className="mt-1 text-sm text-[#52525B]">
              Receive your plain-English PDF audit report and hack alerts at {userEmail}.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={weeklyAlerts}
            disabled={saving}
            onClick={handleToggleAlerts}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
              weeklyAlerts
                ? "border-[#15803D] bg-[#15803D]"
                : "border-[#E4E4E7] bg-[#E4E4E7]"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-[#FDFCFB] transition-transform ${
                weeklyAlerts ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
        {statusMsg && <p className="text-xs font-medium text-[#15803D]">{statusMsg}</p>}

        <div className="border-t border-[#E4E4E7] pt-4">
          <button
            type="button"
            disabled={sendingTestEmail}
            onClick={handleSendTestEmail}
            className="rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-[#FDFCFB] transition-colors hover:bg-[#1E3A8A]/90 disabled:opacity-60 cursor-pointer"
          >
            {sendingTestEmail ? "Sending Test Report..." : "Send Test Weekly Email Report"}
          </button>
          {testEmailMsg && (
            <p className="mt-2.5 text-xs font-medium text-[#15803D]" role="status">
              {testEmailMsg}
            </p>
          )}
        </div>
      </div>

      {/* Admin Promotional Email Trigger */}
      {isAdmin && (
        <div className="surface-card rounded-2xl border-[#059669] p-6">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#059669]">
            Admin Outreach (DPDP Compliant)
          </p>
          <h2 className="mt-1 font-heading text-base font-bold text-primary">
            Promotional Offer Campaign
          </h2>
          <p className="mt-1 text-sm text-secondary">
            Send the ₹149 for 2 months Weekly Shield offer to all opted-in free-trial users with
            a one-click unsubscribe link.
          </p>
          <button
            type="button"
            disabled={sendingPromo}
            onClick={handleSendPromo}
            className="mt-4 rounded-xl bg-[#059669] px-4 py-2 text-xs font-semibold text-[#FFFFFF] hover:bg-[#065F46] disabled:opacity-60 cursor-pointer"
          >
            {sendingPromo ? "Sending Promo..." : "Send Promotional Offer Email"}
          </button>
          {promoMsg && (
            <p className="mt-2.5 text-xs font-medium text-[#059669]" role="status">
              {promoMsg}
            </p>
          )}
        </div>
      )}

      {/* Sign Out */}
      <div className="surface-card rounded-2xl p-6">
        <h2 className="font-heading text-base font-bold text-[#18181B]">Session</h2>
        <p className="mt-1 text-sm text-[#52525B]">
          Sign out of your SiteRaksha account on this browser.
        </p>
        <button
          type="button"
          onClick={handleSignOut}
          className="mt-4 rounded-lg border border-[#18181B] px-4 py-2 text-xs font-semibold text-[#18181B] transition-colors hover:bg-[#18181B] hover:text-[#FDFCFB] cursor-pointer"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}
