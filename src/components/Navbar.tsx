"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ThemeToggle } from "@/components/ThemeToggle";

export function SiteRakshaLogo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M14 2.5L4.5 6.5V13.4C4.5 19.35 8.55 24.85 14 26.25C19.45 24.85 23.5 19.35 23.5 13.4V6.5L14 2.5Z"
          className="fill-[#09090B] dark:fill-[#FAFAFA]"
        />
        <path
          d="M14 5.2L7 8.15V13.35C7 17.95 10 22.25 14 23.45C18 22.25 21 17.95 21 13.35V8.15L14 5.2Z"
          className="fill-[#FFFFFF] dark:fill-[#09090B]"
        />
        <path
          d="M10.75 14.1L12.95 16.3L17.45 11.55"
          stroke="#059669"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-heading text-xl font-bold tracking-tight text-primary">
        SiteRaksha
      </span>
    </span>
  );
}

const navLinks = [
  { label: "How It Works", href: "/how-it-works" },
  { label: "Sample Report", href: "/sample-report" },
  { label: "Bug Reports", href: "/bug-reports" },
  { label: "Pricing", href: "/pricing" },
  { label: "Legal", href: "/privacy-policy" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      setUserEmail(data.session?.user?.email ?? null);
      setAuthLoaded(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
      setAuthLoaded(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    setMobileOpen(false);
    const supabase = createClient();
    await supabase.auth.signOut();
    setUserEmail(null);
    router.push("/");
    router.refresh();
  };

  const handleStartFreeScan = () => {
    setMobileOpen(false);
    const input = document.getElementById("audit-url-input") as HTMLInputElement | null;
    if (input) {
      input.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => input.focus(), 350);
    } else {
      router.push("/");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-page/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          prefetch={true}
          className="rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]"
        >
          <SiteRakshaLogo />
        </Link>

        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          {navLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-all duration-150 ${
                  active
                    ? "border border-hairline bg-surface text-primary shadow-xs"
                    : "text-secondary hover:bg-subtle hover:text-primary"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <ThemeToggle />
          {authLoaded && userEmail ? (
            <>
              <Link
                href="/dashboard"
                prefetch={true}
                className="inline-flex items-center justify-center rounded-lg bg-[#059669] px-4 py-2 text-sm font-semibold text-[#FFFFFF] shadow-xs transition-all duration-150 hover:bg-[#065F46]"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center justify-center rounded-lg border border-hairline bg-surface px-3.5 py-2 text-sm font-semibold text-primary shadow-xs transition-all duration-150 hover:bg-subtle cursor-pointer"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                prefetch={true}
                className="inline-flex items-center justify-center rounded-lg border border-hairline bg-surface px-3.5 py-2 text-sm font-semibold text-primary shadow-xs transition-all duration-150 hover:bg-subtle"
              >
                Sign In
              </Link>
              <button
                type="button"
                onClick={handleStartFreeScan}
                className="inline-flex items-center justify-center rounded-lg bg-[#059669] px-4 py-2 text-sm font-semibold text-[#FFFFFF] shadow-xs transition-all duration-150 hover:bg-[#065F46] cursor-pointer"
              >
                Start Free Scan
              </button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg border border-hairline bg-surface p-2 text-primary shadow-xs"
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? (
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path
                  d="M5 5L15 15M15 5L5 15"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path
                  d="M3 6H17M3 10H17M3 14H17"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-hairline bg-surface px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-primary hover:bg-subtle"
              >
                {item.label}
              </Link>
            ))}
            {authLoaded && userEmail ? (
              <div className="mt-2 flex flex-col gap-2 border-t border-hairline pt-3">
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="w-full rounded-lg bg-[#059669] px-4 py-2.5 text-center text-sm font-semibold text-[#FFFFFF] hover:bg-[#065F46]"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full rounded-lg border border-hairline bg-subtle px-4 py-2.5 text-sm font-semibold text-primary cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="mt-2 flex flex-col gap-2 border-t border-hairline pt-3">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full rounded-lg border border-hairline bg-subtle px-4 py-2.5 text-center text-sm font-semibold text-primary"
                >
                  Sign In
                </Link>
                <button
                  type="button"
                  onClick={handleStartFreeScan}
                  className="w-full rounded-lg bg-[#059669] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] hover:bg-[#065F46] cursor-pointer"
                >
                  Start Free Scan
                </button>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
