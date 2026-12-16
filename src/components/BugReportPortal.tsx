"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const ISSUE_CATEGORIES = [
  "Broken Link / 404",
  "Checkout / Payment Issue",
  "Mobile Layout Bug",
  "Malware / Spam Hack",
  "SiteRaksha Platform Bug",
  "Other",
] as const;

const SEVERITY_LEVELS = ["Critical", "High", "Medium", "Low"] as const;

interface SubmittedBugRow {
  id: string;
  subject: string;
  website_url: string | null;
  category: string | null;
  severity: string | null;
  message: string;
  status: string;
  created_at: string;
}

function getStatusBadgeStyle(status: string): string {
  const lower = status.toLowerCase();
  if (lower === "resolved") {
    return "border-[#059669]/30 bg-[#ECFDF5] text-[#065F46] dark:bg-[#059669]/15 dark:text-[#6EE7B7]";
  }
  if (lower === "in review") {
    return "border-[#1E3A8A]/30 bg-[#EFF6FF] text-[#1E3A8A] dark:bg-[#1E3A8A]/20 dark:text-[#93C5FD]";
  }
  return "border-[#D97706]/30 bg-[#FFFBEB] text-[#B45309] dark:bg-[#D97706]/15 dark:text-[#FCD34D]";
}

export function BugReportPortal() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [category, setCategory] = useState<string>(ISSUE_CATEGORIES[0]);
  const [severity, setSeverity] = useState<string>("High");
  const [description, setDescription] = useState("");
  const [consentChecked, setConsentChecked] = useState(false);

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [myReports, setMyReports] = useState<SubmittedBugRow[]>([]);
  const [loadingReports, setLoadingReports] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadUserReports = useCallback(async () => {
    setLoadingReports(true);
    try {
      const res = await fetch("/api/my-inquiries", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setMyReports((data?.inquiries ?? []) as SubmittedBugRow[]);
      }
    } finally {
      setLoadingReports(false);
    }
  }, []);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      if (user?.email) {
        setIsLoggedIn(true);
        setEmail(user.email);
        const metaName =
          typeof user.user_metadata?.full_name === "string"
            ? user.user_metadata.full_name
            : "";
        if (metaName) setName(metaName);
        loadUserReports();
      }
    });
  }, [loadUserReports]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!name.trim() || !email.trim() || !email.includes("@") || !description.trim()) {
      setErrorMsg("Please fill in your name, email address, and bug description.");
      return;
    }

    if (!consentChecked) {
      setErrorMsg(
        "Please accept the DPDP consent checkbox to acknowledge how we process your bug report."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          websiteUrl: websiteUrl.trim(),
          category,
          severity,
          message: description.trim(),
          consent: consentChecked,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || "Unable to submit bug report. Please try again.");
        return;
      }

      setSuccessMsg(
        `Bug report submitted (${data.subject}). Our team at creatorbridge17@gmail.com has been notified.`
      );
      setWebsiteUrl("");
      setDescription("");
      setConsentChecked(false);

      if (isLoggedIn) {
        await loadUserReports();
      }
    } catch {
      setErrorMsg("Network error while submitting bug report. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8 space-y-10">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#059669]">
          Bug &amp; Website Issue Reporting Portal
        </p>
        <h1 className="mt-1.5 font-heading text-3xl font-bold tracking-[-0.02em] text-primary sm:text-4xl">
          Submit a Bug / Website Issue
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-secondary sm:text-base">
          Found a broken page, checkout issue, malware injection, or SiteRaksha platform bug?
          Report it below and our team will review it promptly.
        </p>
      </div>

      {/* Bug Submission Form Card */}
      <div className="surface-card rounded-2xl p-6 sm:p-8">
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="bug-name" className="block text-xs font-semibold text-primary">
                Your Name
              </label>
              <input
                id="bug-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="mt-1.5 w-full rounded-xl border border-hairline bg-subtle/50 px-3.5 py-2.5 text-sm text-primary placeholder:text-secondary/70 focus:border-[#059669] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="bug-email" className="block text-xs font-semibold text-primary">
                Email Address
              </label>
              <input
                id="bug-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@gmail.com"
                className="mt-1.5 w-full rounded-xl border border-hairline bg-subtle/50 px-3.5 py-2.5 font-mono text-sm text-primary placeholder:font-sans placeholder:text-secondary/70 focus:border-[#059669] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="bug-url" className="block text-xs font-semibold text-primary">
              Affected Website URL
            </label>
            <input
              id="bug-url"
              type="text"
              inputMode="url"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://example.com/broken-page"
              className="mt-1.5 w-full rounded-xl border border-hairline bg-subtle/50 px-3.5 py-2.5 font-mono text-sm text-primary placeholder:text-secondary/70 focus:border-[#059669] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="bug-category" className="block text-xs font-semibold text-primary">
                Category
              </label>
              <select
                id="bug-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-hairline bg-subtle/50 px-3.5 py-2.5 text-sm text-primary focus:border-[#059669] focus:outline-none"
              >
                {ISSUE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold text-primary">Severity</span>
              <div className="mt-1.5 grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="Severity">
                {SEVERITY_LEVELS.map((level) => {
                  const selected = severity === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setSeverity(level)}
                      className={`rounded-xl border py-2.5 font-mono text-xs font-semibold transition-all cursor-pointer ${
                        selected
                          ? "border-[#059669] bg-[#059669] text-[#FFFFFF]"
                          : "border-hairline bg-subtle/50 text-secondary hover:text-primary"
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="bug-description" className="block text-xs font-semibold text-primary">
              Description &amp; Steps to Reproduce
            </label>
            <textarea
              id="bug-description"
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what happened, where it occurred, and steps to reproduce the issue..."
              className="mt-1.5 w-full rounded-xl border border-hairline bg-subtle/50 px-3.5 py-2.5 text-sm text-primary placeholder:text-secondary/70 focus:border-[#059669] focus:outline-none"
            />
          </div>

          <div className="flex items-start gap-2.5">
            <input
              id="bug-dpdp-consent"
              type="checkbox"
              checked={consentChecked}
              onChange={(e) => {
                setConsentChecked(e.target.checked);
                if (errorMsg) setErrorMsg(null);
              }}
              className="mt-1 h-4 w-4 rounded border-hairline accent-[#059669]"
            />
            <label htmlFor="bug-dpdp-consent" className="text-xs leading-relaxed text-secondary">
              I consent to SiteRaksha processing my name, email, and bug details to investigate this
              issue in accordance with the{" "}
              <Link href="/privacy-policy" className="font-semibold text-[#059669] underline">
                Privacy Policy
              </Link>{" "}
              (DPDP Act, 2023).
            </label>
          </div>

          {errorMsg && (
            <p
              className="rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] dark:bg-[#DC2626]/10 px-3.5 py-2.5 text-xs font-medium text-[#DC2626]"
              role="alert"
            >
              {errorMsg}
            </p>
          )}

          {successMsg && (
            <p
              className="rounded-lg border border-[#059669]/30 bg-[#ECFDF5] dark:bg-[#059669]/10 px-3.5 py-2.5 text-xs font-medium text-[#065F46] dark:text-[#6EE7B7]"
              role="status"
            >
              {successMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#059669] px-5 py-3 text-sm font-semibold text-[#FFFFFF] shadow-xs transition-colors hover:bg-[#065F46] disabled:opacity-60 cursor-pointer"
          >
            {submitting ? "Submitting Report..." : "Submit Bug Report"}
          </button>
        </form>
      </div>

      {/* My Submitted Bug Reports (If Logged In) */}
      {isLoggedIn && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-heading text-xl font-bold text-primary">
                My Submitted Bug Reports
              </h2>
              <p className="mt-1 text-xs text-secondary">
                Live status of reports submitted under {email}.
              </p>
            </div>
            <button
              type="button"
              onClick={loadUserReports}
              disabled={loadingReports}
              className="rounded-lg border border-hairline bg-surface px-3 py-1.5 text-xs font-semibold text-primary hover:bg-subtle cursor-pointer"
            >
              {loadingReports ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {loadingReports && myReports.length === 0 ? (
            <div className="surface-card rounded-2xl p-6 text-sm text-secondary">
              Loading your submitted reports...
            </div>
          ) : myReports.length === 0 ? (
            <div className="surface-card rounded-2xl p-6 text-sm text-secondary">
              You have not submitted any bug reports under this email yet.
            </div>
          ) : (
            <div className="surface-card overflow-x-auto rounded-2xl">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-hairline bg-subtle font-mono text-[11px] font-semibold uppercase tracking-wider text-secondary">
                  <tr>
                    <th className="px-4 py-3.5">Date</th>
                    <th className="px-4 py-3.5">Subject / Category</th>
                    <th className="px-4 py-3.5">Affected URL</th>
                    <th className="px-4 py-3.5">Message</th>
                    <th className="px-4 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7] dark:divide-white/[0.08]">
                  {myReports.map((row) => (
                    <tr key={row.id} className="hover:bg-subtle/50">
                      <td className="px-4 py-3.5 whitespace-nowrap font-mono text-xs text-secondary">
                        {new Date(row.created_at).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold text-primary">
                        {row.subject}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-secondary break-all">
                        {row.website_url || "N/A"}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-secondary max-w-xs truncate">
                        {row.message}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${getStatusBadgeStyle(
                            row.status
                          )}`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
