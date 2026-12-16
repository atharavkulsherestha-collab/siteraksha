"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import { SiteRakshaLogo } from "@/components/Navbar";
import { ThemeToggle } from "@/components/ThemeToggle";

interface DashboardShellProps {
  userEmail: string;
  planStatus: "free_trial" | "pending_verification" | "active_shield";
  children: ReactNode;
}

const navItems = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <rect x="2.5" y="2.5" width="5.5" height="5.5" rx="1" stroke="currentColor" strokeWidth="1.5" />
        <rect x="10" y="2.5" width="5.5" height="5.5" rx="1" stroke="currentColor" strokeWidth="1.5" />
        <rect x="2.5" y="10" width="5.5" height="5.5" rx="1" stroke="currentColor" strokeWidth="1.5" />
        <rect x="10" y="10" width="5.5" height="5.5" rx="1" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    label: "Audit History",
    href: "/dashboard/audits",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path
          d="M4.5 2.5H11L14.5 6V15.5H4.5V2.5Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M10.5 2.5V6.5H14.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M7 9.5H12M7 12.5H10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: "Monitored Websites",
    href: "/dashboard/websites",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <circle cx="9" cy="9" r="6.5" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M2.8 9H15.2M9 2.5C10.8 4.4 11.7 6.7 11.7 9C11.7 11.3 10.8 13.6 9 15.5C7.2 13.6 6.3 11.3 6.3 9C6.3 6.7 7.2 4.4 9 2.5Z"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    ),
  },
  {
    label: "Plans & Billing",
    href: "/dashboard/billing",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <rect x="2" y="4" width="14" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M2 7.5H16" stroke="currentColor" strokeWidth="1.5" />
        <path d="M5 11H8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: "Account & Alerts",
    href: "/dashboard/settings",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <circle cx="9" cy="6" r="3" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M3.5 15.5C3.5 12.7 5.9 11 9 11C12.1 11 14.5 12.7 14.5 15.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

function getBreadcrumbLabel(pathname: string): string {
  if (pathname.startsWith("/admin")) return "Admin Panel";
  const found = navItems.find((item) =>
    item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href)
  );
  return found?.label ?? "Workspace";
}

export function DashboardShell({ userEmail, planStatus, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  const currentSection = getBreadcrumbLabel(pathname);
  const isAdmin = userEmail.toLowerCase() === "creatorbridge17@gmail.com";

  return (
    <div className="flex min-h-screen bg-page text-primary">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#18181B]/30 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-hairline bg-surface transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#E4E4E7] px-5">
          <Link href="/" className="focus:outline-none">
            <SiteRakshaLogo />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-md p-1 text-[#52525B] lg:hidden"
            aria-label="Close sidebar"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M4 4L14 14M14 4L4 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3.5" aria-label="Dashboard navigation">
          {navItems.map((item) => {
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? "border border-[#E4E4E7] bg-[#F8F7F4] font-semibold text-[#18181B] shadow-xs"
                    : "text-[#52525B] hover:bg-[#F3F1EC]/70 hover:text-[#18181B]"
                }`}
              >
                <span className={isActive ? "text-[#059669]" : "text-[#71717A]"}>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}

          {isAdmin && (
            <Link
              href="/admin"
              prefetch={true}
              onClick={() => setSidebarOpen(false)}
              className={`mt-3 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                pathname.startsWith("/admin")
                  ? "border border-[#059669]/40 bg-[#059669]/10 font-semibold text-[#059669]"
                  : "text-secondary hover:bg-subtle hover:text-primary"
              }`}
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path
                  d="M9 2L3.5 4.3V8.7C3.5 12.3 5.85 15.6 9 16.5C12.15 15.6 14.5 12.3 14.5 8.7V4.3L9 2Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M6.8 9.2L8.3 10.7L11.4 7.5"
                  stroke="#059669"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Admin Panel</span>
            </Link>
          )}
        </nav>

        <div className="border-t border-[#E4E4E7] p-4">
          <div className="rounded-xl border border-[#E4E4E7] bg-[#F8F7F4] p-3">
            <p className="truncate font-mono text-[11px] font-semibold text-[#18181B]">
              {userEmail}
            </p>
            <div className="mt-1 flex items-center gap-1.5">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  planStatus === "active_shield" ? "bg-[#059669]" : "bg-[#D97706]"
                }`}
              />
              <p className="text-[11px] font-medium text-[#52525B]">
                {planStatus === "active_shield"
                  ? "Weekly Shield Active"
                  : planStatus === "pending_verification"
                  ? "Pending Verification"
                  : "Free Trial Plan"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-3 w-full rounded-lg border border-[#E4E4E7] bg-[#FDFCFB] px-3 py-2 text-xs font-semibold text-[#18181B] shadow-xs transition-colors hover:bg-[#F3F1EC] cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-hairline bg-surface/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#F8F7F4] p-2 text-[#18181B] lg:hidden"
              aria-label="Open sidebar"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path d="M2.5 5H15.5M2.5 9H15.5M2.5 13H15.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs sm:text-sm">
              <span className="font-medium text-[#71717A]">SiteRaksha</span>
              <span className="text-[#D4D4D8]">/</span>
              <span className="font-semibold text-[#18181B]">{currentSection}</span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/dashboard"
              prefetch={true}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#059669] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] shadow-xs transition-colors hover:bg-[#065F46]"
            >
              <span>+ New Scan</span>
            </Link>
            <span
              className={`rounded-full border px-2.5 py-1 font-mono text-[11px] font-semibold ${
                planStatus === "active_shield"
                  ? "border-[#059669]/30 bg-[#ECFDF5] text-[#065F46]"
                  : planStatus === "pending_verification"
                  ? "border-[#D97706]/30 bg-[#FFFBEB] text-[#B45309]"
                  : "border-[#E4E4E7] bg-[#F8F7F4] text-[#52525B]"
              }`}
            >
              {planStatus === "active_shield"
                ? "SHIELD"
                : planStatus === "pending_verification"
                ? "PENDING"
                : "TRIAL"}
            </span>
            <Link
              href="/"
              prefetch={true}
              className="rounded-lg border border-[#E4E4E7] bg-[#F8F7F4] px-3 py-1.5 text-xs font-semibold text-[#18181B] hover:bg-[#EFECE6]"
            >
              Home
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
