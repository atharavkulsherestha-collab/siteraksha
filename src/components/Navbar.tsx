"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ThemeToggle } from "@/components/ThemeToggle";

export function SiteRakshaLogo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          light ? "bg-white text-[#1B48E8]" : "bg-[#1B48E8] text-white"
        }`}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 2.5L4.5 6V12C4.5 17 7.8 21.4 12 22.8C16.2 21.4 19.5 17 19.5 12V6L12 2.5Z"
            stroke="currentColor"
            strokeWidth="2.1"
          />
          <path
            d="M9.2 12.4L11.2 14.4L15.2 10.2"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span
        className={`font-serif-display text-2xl font-normal tracking-tight ${
          light ? "text-white" : "text-primary"
        }`}
      >
        SiteRaksha
      </span>
    </span>
  );
}

const navLinks = [
  { label: "HOW IT WORKS", href: "/how-it-works" },
  { label: "SAMPLE REPORT", href: "/sample-report" },
  { label: "BUG REPORTS", href: "/bug-reports" },
  { label: "PRICING", href: "/pricing" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [liked, setLiked] = useState(false);

  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      try {
        setLiked(localStorage.getItem("siteraksha_liked") === "1");
      } catch {
        // ignore storage errors
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  const toggleLike = () => {
    setLiked((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("siteraksha_liked", next ? "1" : "0");
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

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
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md ${
        isHome
          ? "border-white/15 bg-[#1B48E8]/95 text-white"
          : "border-hairline bg-page/90 text-primary"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          prefetch={true}
          className="rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <SiteRakshaLogo light={isHome} />
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {navLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                className={`px-3 py-2 font-mono text-[11px] font-medium tracking-[0.08em] transition-colors ${
                  isHome
                    ? active
                      ? "text-white underline underline-offset-4"
                      : "text-white/80 hover:text-white"
                    : active
                    ? "text-[#1B48E8] font-semibold"
                    : "text-secondary hover:text-primary"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleLike}
            aria-pressed={liked}
            aria-label={liked ? "Unlike SiteRaksha" : "Like SiteRaksha"}
            className="flex items-center gap-2 rounded-full border border-white/15 bg-[#1B1518] px-3.5 py-1.5 text-xs font-semibold text-white transition-transform duration-150 hover:border-white/30 active:scale-95 cursor-pointer"
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill={liked ? "#FF4D6D" : "none"}
              stroke="#FF4D6D"
              strokeWidth="2.2"
              aria-hidden="true"
              className={`transition-transform duration-200 drop-shadow-[0_0_6px_rgba(255,77,109,0.7)] ${
                liked ? "scale-110" : "scale-100"
              }`}
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            <span className="tabular-nums">
              {(1205 + (liked ? 1 : 0)).toLocaleString("en-US")}
            </span>
          </button>

          {!isHome && <ThemeToggle />}

          {authLoaded && userEmail ? (
            <>
              <Link
                href="/dashboard"
                prefetch={true}
                className={`inline-flex items-center justify-center rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  isHome
                    ? "bg-white text-[#0B0B0F] hover:bg-white/90"
                    : "bg-[#1B48E8] text-white hover:bg-[#12319E]"
                }`}
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className={`inline-flex items-center justify-center rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  isHome
                    ? "border-white/28 text-white hover:bg-white/10"
                    : "border-hairline text-primary hover:bg-subtle"
                }`}
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                prefetch={true}
                className={`inline-flex items-center justify-center rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                  isHome
                    ? "border-white/28 text-white hover:bg-white/10"
                    : "border-hairline text-primary hover:bg-subtle"
                }`}
              >
                Sign In
              </Link>
              <button
                type="button"
                onClick={handleStartFreeScan}
                className={`inline-flex items-center justify-center rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  isHome
                    ? "bg-white text-[#0B0B0F] hover:bg-white/90"
                    : "bg-[#1B48E8] text-white hover:bg-[#12319E]"
                }`}
              >
                Start Free Scan
              </button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {!isHome && <ThemeToggle />}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border ${
              isHome
                ? "border-white/28 bg-white/10 text-white"
                : "border-hairline bg-surface text-primary"
            }`}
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
                  d="M3.5 6H16.5M3.5 10H16.5M3.5 14H16.5"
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
        <div
          className={`border-t px-4 py-4 md:hidden ${
            isHome
              ? "border-white/15 bg-[#12319E] text-white"
              : "border-hairline bg-surface text-primary"
          }`}
        >
          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                onClick={() => setMobileOpen(false)}
                className="px-2 py-2 font-mono text-xs font-medium tracking-wider opacity-90 hover:opacity-100"
              >
                {item.label}
              </Link>
            ))}

            {authLoaded && userEmail ? (
              <div className="mt-2 flex flex-col gap-2 border-t border-white/15 pt-3">
                <Link
                  href="/dashboard"
                  prefetch={true}
                  onClick={() => setMobileOpen(false)}
                  className="w-full rounded-full bg-white px-4 py-2.5 text-center text-xs font-semibold text-[#0B0B0F]"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full rounded-full border border-white/28 px-4 py-2.5 text-center text-xs font-semibold cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="mt-2 flex flex-col gap-2 border-t border-white/15 pt-3">
                <Link
                  href="/login"
                  prefetch={true}
                  onClick={() => setMobileOpen(false)}
                  className="w-full rounded-full border border-white/28 px-4 py-2.5 text-center text-xs font-semibold"
                >
                  Sign In
                </Link>
                <button
                  type="button"
                  onClick={handleStartFreeScan}
                  className="w-full rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-[#0B0B0F] cursor-pointer"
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
