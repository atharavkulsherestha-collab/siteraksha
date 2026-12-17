"use client";

import Link from "next/link";
import type { ReactNode } from "react";

interface GlassOrbButtonProps {
  children: ReactNode;
  type?: "button" | "submit" | "reset";
  href?: string;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}

function LiquidOrb() {
  return (
    <span
      className="relative flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#34D399]/50 bg-[#022C22] shadow-[inset_0_2px_6px_rgba(0,0,0,0.8),0_0_12px_rgba(5,150,105,0.45)] transition-all duration-300 group-hover:scale-110 group-hover:shadow-[inset_0_2px_6px_rgba(0,0,0,0.7),0_0_18px_rgba(16,185,129,0.75)]"
      aria-hidden="true"
    >
      <span
        className="liquid-orb-wave absolute -inset-2 rounded-full opacity-80"
        style={{
          background:
            "conic-gradient(from 0deg, #059669, #34D399, #06B6D4, #065F46, #059669)",
        }}
      />
      <span className="relative h-3.5 w-3.5 rounded-full bg-gradient-to-tr from-[#065F46] via-[#10B981] to-[#A7F3D0] opacity-90 blur-[0.5px]" />
      <span className="absolute top-1 left-1.5 h-1.5 w-2 rounded-full bg-white/70 blur-[0.5px]" />
    </span>
  );
}

const baseClasses =
  "group relative inline-flex items-center justify-between gap-3 rounded-full border border-white/15 border-t-white/25 bg-gradient-to-b from-[#1C1F26] to-[#0B0D12] py-1.5 pl-5 pr-1.5 text-sm font-semibold text-[#FAFAFA] shadow-[0_8px_20px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.18)] transition-all duration-200 hover:border-[#059669]/60 hover:shadow-[0_10px_28px_rgba(5,150,105,0.28),inset_0_1px_0_rgba(255,255,255,0.25)] active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer";

export function GlassOrbButton({
  children,
  type = "button",
  href,
  disabled = false,
  onClick,
  className = "",
}: GlassOrbButtonProps) {
  if (href) {
    return (
      <Link href={href} prefetch={true} className={`${baseClasses} ${className}`}>
        <span>{children}</span>
        <LiquidOrb />
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${baseClasses} ${className}`}
    >
      <span>{children}</span>
      <LiquidOrb />
    </button>
  );
}
