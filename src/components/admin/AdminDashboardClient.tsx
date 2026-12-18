"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { UserProfile } from "@/lib/supabase/profile";

export interface AdminInquiryRow {
  id: string;
  name: string;
  email: string;
  subject: string;
  website_url: string | null;
  category: string | null;
  severity: string | null;
  message: string;
  status: string;
  created_at: string;
}

interface AdminDashboardClientProps {
  initialUsers: UserProfile[];
  initialInquiries: AdminInquiryRow[];
  initialTotalScans: number;
  hasServiceRoleKey: boolean;
  initialDbError: string | null;
}

export function AdminDashboardClient({
  initialUsers,
  initialInquiries,
  initialTotalScans,
  hasServiceRoleKey,
  initialDbError,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [users, setUsers] = useState<UserProfile[]>(initialUsers);
  const [inquiries, setInquiries] = useState<AdminInquiryRow[]>(initialInquiries);
  const [totalScans, setTotalScans] = useState(initialTotalScans);
  const [dbError, setDbError] = useState<string | null>(initialDbError);

  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [promoBusy, setPromoBusy] = useState(false);
  const [promoMsg, setPromoMsg] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const totalUsers = users.length;
  const freeTrialUsers = users.filter((u) => u.plan_status === "free_trial").length;
  const pendingApprovals = users.filter((u) => u.plan_status === "pending_verification").length;
  const activePaid = users.filter((u) => u.plan_status === "active_shield").length;

  const handleRefreshData = async () => {
    setRefreshing(true);
    setErrorBanner(null);
    setActionMsg(null);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data?.error || "Failed to refresh admin data.");
        return;
      }
      setUsers((data.users ?? []) as UserProfile[]);
      setInquiries((data.inquiries ?? []) as AdminInquiryRow[]);
      setTotalScans(data.totalScans ?? 0);
      setDbError(data.dbError ?? null);
      setActionMsg("Admin data refreshed from Supabase.");
    } catch {
      setErrorBanner("Network error while refreshing admin data.");
    } finally {
      setRefreshing(false);
    }
  };

  const handleUserAction = async (userId: string, action: "approve" | "reset") => {
    setBusyId(userId);
    setActionMsg(null);
    setErrorBanner(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data?.error || "Failed to update user.");
        return;
      }
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId
            ? {
                ...u,
                plan_status: data.plan_status,
                plan_expires_at: data.plan_expires_at,
                free_trials_used:
                  typeof data.free_trials_used === "number"
                    ? data.free_trials_used
                    : u.free_trials_used,
              }
            : u
        )
      );
      setActionMsg(
        action === "approve"
          ? "User approved and activated on Weekly Shield for 60 days."
          : "User reset to Free Trial (0 of 2 used)."
      );
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleInquiryStatus = async (inquiryId: string, currentStatus: string) => {
    setBusyId(inquiryId);
    setActionMsg(null);
    setErrorBanner(null);
    const isCurrentlyResolved = currentStatus.toLowerCase() === "resolved";
    const nextStatus = isCurrentlyResolved ? "New" : "Resolved";

    try {
      const res = await fetch("/api/admin/inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inquiryId, status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data?.error || "Failed to update inquiry status.");
        return;
      }
      setInquiries((prev) =>
        prev.map((row) => (row.id === inquiryId ? { ...row, status: data.status } : row))
      );
      setActionMsg(`Inquiry marked as ${data.status}.`);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handlePromoBroadcast = async (testOnly = false) => {
    setPromoBusy(true);
    setPromoMsg(null);
    setPromoError(null);
    setErrorBanner(null);
    try {
      const res = await fetch("/api/admin/send-promo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ testOnly }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPromoError(data?.note || data?.error || "Failed to send promo email.");
        return;
      }
      if (data.failedCount > 0 && data.sentCount === 0) {
        setPromoError(data.note || "Resend could not deliver to unverified recipients.");
      } else {
        setPromoMsg(
          data.note ||
            `Sent ₹149 Intro Offer email to ${data.sentCount} opted-in free-trial user(s).`
        );
      }
    } catch {
      setPromoError("Network error while sending promo email.");
    } finally {
      setPromoBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#059669]">
            Founder &amp; Admin Console
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-primary sm:text-3xl">
            SiteRaksha Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-secondary">
            Manage user subscriptions, approve UPI UTR payments, resolve bug reports, and broadcast
            intro offers.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefreshData}
          disabled={refreshing}
          className="inline-flex items-center gap-2 rounded-xl border border-hairline bg-surface px-4 py-2 text-xs font-semibold text-primary shadow-xs transition-colors hover:bg-subtle disabled:opacity-60 cursor-pointer"
        >
          <span>{refreshing ? "Refreshing..." : "Refresh Data"}</span>
        </button>
      </div>

      {!hasServiceRoleKey && (
        <div
          className="rounded-xl border border-[#D97706]/40 bg-[#FFFBEB] dark:bg-[#D97706]/15 px-4 py-3 text-xs font-medium text-[#B45309] dark:text-[#FCD34D]"
          role="alert"
        >
          Warning: SUPABASE_SERVICE_ROLE_KEY is missing in .env.local. Admin queries may be
          blocked by Row Level Security.
        </div>
      )}

      {dbError && (
        <div
          className="rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2] dark:bg-[#DC2626]/10 px-4 py-3 text-xs font-medium text-[#DC2626]"
          role="alert"
        >
          Database Error: {dbError}. Ensure you have run the latest supabase/schema.sql (including
          GRANT statements) in your Supabase SQL Editor.
        </div>
      )}

      {errorBanner && (
        <div
          className="rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2] dark:bg-[#DC2626]/10 px-4 py-3 text-xs font-medium text-[#DC2626]"
          role="alert"
        >
          {errorBanner}
        </div>
      )}

      {actionMsg && (
        <div
          className="rounded-xl border border-[#059669]/30 bg-[#ECFDF5] dark:bg-[#059669]/10 px-4 py-3 text-xs font-medium text-[#065F46] dark:text-[#6EE7B7]"
          role="status"
        >
          {actionMsg}
        </div>
      )}

      {/* 1. Overview KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="surface-card rounded-2xl p-4">
          <p className="text-xs font-medium text-secondary">Total Users</p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-primary">
            {totalUsers}
          </p>
        </div>
        <div className="surface-card rounded-2xl p-4">
          <p className="text-xs font-medium text-secondary">Free Trial Users</p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-primary">
            {freeTrialUsers}
          </p>
        </div>
        <div className="surface-card rounded-2xl p-4">
          <p className="text-xs font-medium text-secondary">Pending Approvals</p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#D97706]">
            {pendingApprovals}
          </p>
        </div>
        <div className="surface-card rounded-2xl p-4">
          <p className="text-xs font-medium text-secondary">Active Shield</p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#059669]">
            {activePaid}
          </p>
        </div>
        <div className="surface-card rounded-2xl p-4 col-span-2 lg:col-span-1">
          <p className="text-xs font-medium text-secondary">Total Scans</p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-primary">
            {totalScans}
          </p>
        </div>
      </div>

      {/* 2. Client & Subscription Manager */}
      <section className="space-y-3">
        <h2 className="font-heading text-xl font-bold text-primary">
          Client &amp; Subscription Manager
        </h2>
        <div className="surface-card overflow-x-auto rounded-2xl">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-hairline bg-subtle font-mono text-[11px] font-semibold uppercase tracking-wider text-secondary">
              <tr>
                <th className="px-4 py-3.5">Email</th>
                <th className="px-4 py-3.5">Monitored Domain</th>
                <th className="px-4 py-3.5">Plan Status</th>
                <th className="px-4 py-3.5">UPI UTR</th>
                <th className="px-4 py-3.5">Promo</th>
                <th className="px-4 py-3.5">Trials</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7] dark:divide-white/[0.08]">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-sm text-secondary">
                    No user profiles found.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-subtle/50">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-primary">
                      {u.email}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-secondary">
                      {u.monitored_domain || "N/A"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                          u.plan_status === "active_shield"
                            ? "border-[#059669]/30 bg-[#ECFDF5] text-[#065F46] dark:bg-[#059669]/15 dark:text-[#6EE7B7]"
                            : u.plan_status === "pending_verification"
                            ? "border-[#D97706]/30 bg-[#FFFBEB] text-[#B45309] dark:bg-[#D97706]/15 dark:text-[#FCD34D]"
                            : "border-hairline bg-subtle text-secondary"
                        }`}
                      >
                        {u.plan_status}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-secondary">
                      {u.utr_reference || "-"}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {u.promo_code ? (
                        <span className="inline-block rounded-full border border-[#059669]/30 bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-semibold text-[#065F46] dark:bg-[#059669]/15 dark:text-[#6EE7B7]">
                          {u.promo_code} (₹119)
                        </span>
                      ) : (
                        <span className="text-secondary">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-primary">
                      {u.free_trials_used} / 2
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={busyId === u.id}
                          onClick={() => handleUserAction(u.id, "approve")}
                          className="rounded-lg bg-[#059669] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#065F46] disabled:opacity-50 cursor-pointer"
                        >
                          Approve &amp; Activate (60 Days)
                        </button>
                        <button
                          type="button"
                          disabled={busyId === u.id}
                          onClick={() => handleUserAction(u.id, "reset")}
                          className="rounded-lg border border-hairline bg-subtle px-3 py-1.5 text-xs font-semibold text-primary hover:opacity-80 disabled:opacity-50 cursor-pointer"
                        >
                          Reset to Free Trial
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Contact & Bug Reports Inbox */}
      <section className="space-y-3">
        <h2 className="font-heading text-xl font-bold text-primary">
          Contact &amp; Bug Reports Inbox
        </h2>
        <div className="surface-card overflow-x-auto rounded-2xl">
          {inquiries.length === 0 ? (
            <div className="p-6 text-sm text-secondary">No inquiries or bug reports yet.</div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-hairline bg-subtle font-mono text-[11px] font-semibold uppercase tracking-wider text-secondary">
                <tr>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5">From</th>
                  <th className="px-4 py-3.5">Subject</th>
                  <th className="px-4 py-3.5">Message</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7] dark:divide-white/[0.08]">
                {inquiries.map((inq) => {
                  const isResolved = inq.status.toLowerCase() === "resolved";
                  return (
                    <tr key={inq.id} className="hover:bg-subtle/50">
                      <td className="px-4 py-3 whitespace-nowrap font-mono text-xs text-secondary">
                        {new Date(inq.created_at).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                        })}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <p className="font-semibold text-primary">{inq.name}</p>
                        <p className="font-mono text-[11px] text-secondary">{inq.email}</p>
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-primary">
                        <p>{inq.subject}</p>
                        {inq.website_url && (
                          <p className="font-mono text-[11px] text-secondary">{inq.website_url}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-secondary max-w-xs truncate">
                        {inq.message}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                            isResolved
                              ? "border-[#059669]/30 bg-[#ECFDF5] text-[#065F46] dark:bg-[#059669]/15 dark:text-[#6EE7B7]"
                              : "border-[#D97706]/30 bg-[#FFFBEB] text-[#B45309] dark:bg-[#D97706]/15 dark:text-[#FCD34D]"
                          }`}
                        >
                          {inq.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          disabled={busyId === inq.id}
                          onClick={() => handleToggleInquiryStatus(inq.id, inq.status)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-50 cursor-pointer ${
                            isResolved
                              ? "border border-hairline bg-subtle text-primary hover:opacity-80"
                              : "bg-[#18181B] dark:bg-[#FAFAFA] text-[#FAFAFA] dark:text-[#09090B] hover:opacity-90"
                          }`}
                        >
                          {isResolved ? "Reopen" : "Mark Resolved"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* 4. Promo Email Broadcast */}
      <section className="surface-card rounded-2xl border-[#059669] p-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#059669]">
          Promo Email Broadcast
        </p>
        <h2 className="mt-1 font-heading text-lg font-bold text-primary">
          Send ₹149 Intro Offer to Opted-In Free Trial Users
        </h2>
        <p className="mt-1 text-sm text-secondary">
          Sends the Weekly Shield introductory offer via Resend to all free_trial users who have
          not unsubscribed (with a one-click DPDP unsubscribe link).
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={promoBusy}
            onClick={() => handlePromoBroadcast(false)}
            className="rounded-xl bg-[#059669] px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] hover:bg-[#065F46] disabled:opacity-60 cursor-pointer"
          >
            {promoBusy ? "Sending..." : "Send Promo Email"}
          </button>
          <button
            type="button"
            disabled={promoBusy}
            onClick={() => handlePromoBroadcast(true)}
            className="rounded-xl border border-hairline bg-subtle px-5 py-2.5 text-sm font-semibold text-primary hover:opacity-80 disabled:opacity-60 cursor-pointer"
          >
            {promoBusy ? "Sending..." : "Send Test Promo to My Email"}
          </button>
        </div>
        {promoMsg && (
          <p
            className="mt-3 rounded-lg border border-[#059669]/30 bg-[#ECFDF5] dark:bg-[#059669]/10 px-3.5 py-2 text-xs font-medium text-[#065F46] dark:text-[#6EE7B7]"
            role="status"
          >
            {promoMsg}
          </p>
        )}
        {promoError && (
          <p
            className="mt-3 rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] dark:bg-[#DC2626]/10 px-3.5 py-2 text-xs font-medium text-[#DC2626]"
            role="alert"
          >
            {promoError}
          </p>
        )}
      </section>
    </div>
  );
}
