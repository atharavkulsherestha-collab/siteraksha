"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const CONSENT_KEY = "siteraksha_cookie_consent";

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CONSENT_KEY);
      if (!saved) {
        const timer = setTimeout(() => setVisible(true), 0);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const handleChoice = (choice: "accepted" | "rejected") => {
    try {
      window.localStorage.setItem(CONSENT_KEY, choice);
    } catch {
      // Ignore storage access errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="surface-card fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-4xl rounded-2xl p-4 sm:p-5"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <p className="text-xs leading-relaxed text-secondary sm:text-sm">
          SiteRaksha uses essential cookies for sign-in sessions. Non-essential analytics cookies
          load only if you click Accept. Read our{" "}
          <Link href="/privacy-policy" className="font-semibold text-[#059669] underline">
            Privacy Policy
          </Link>
          .
        </p>
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleChoice("rejected")}
            className="rounded-lg border border-hairline bg-subtle px-4 py-2 text-xs font-semibold text-primary transition-colors hover:opacity-80 cursor-pointer"
          >
            Reject
          </button>
          <button
            type="button"
            onClick={() => handleChoice("accepted")}
            className="rounded-lg bg-[#059669] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#065F46] cursor-pointer"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
