/* eslint-disable @next/next/no-img-element */
"use client";

import { PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from "react";

const RADAR_BADGES = ["clean", "flagged", "protected"] as const;

export function ProtectionModules() {
  // Card 1: Spring physics twin discs
  const card1Ref = useRef<HTMLDivElement | null>(null);
  const [discPos, setDiscPos] = useState({ x: 0, y: 0 });
  const targetDiscRef = useRef({ x: 0, y: 0 });
  const velDiscRef = useRef({ x: 0, y: 0 });
  const draggingDiscRef = useRef(false);

  // Card 2: Cursor-following pill badge
  const [radarBadgeIdx, setRadarBadgeIdx] = useState(0);
  const [radarCursor, setRadarCursor] = useState({ x: 180, y: 90, visible: false });

  // Card 3: Interactive rising trend chart
  const [chartProgress, setChartProgress] = useState(0.82);

  // Shared cursor parallax for grass at bottom of cards
  const [grassShift, setGrassShift] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const onPointerMove = (e: PointerEvent) => {
      const ratio = e.clientX / window.innerWidth - 0.5;
      setGrassShift(ratio * -18);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let rafId = 0;
    const stepPhysics = () => {
      const cur = discPos;
      const target = targetDiscRef.current;
      const vel = velDiscRef.current;

      const ax = (target.x - cur.x) * 0.14;
      const ay = (target.y - cur.y) * 0.14;
      vel.x = (vel.x + ax) * 0.78;
      vel.y = (vel.y + ay) * 0.78;

      if (Math.abs(vel.x) > 0.02 || Math.abs(vel.y) > 0.02) {
        setDiscPos((prev) => ({
          x: Math.max(-44, Math.min(44, prev.x + vel.x)),
          y: Math.max(-28, Math.min(28, prev.y + vel.y)),
        }));
      }
      rafId = window.requestAnimationFrame(stepPhysics);
    };
    rafId = window.requestAnimationFrame(stepPhysics);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [discPos]);

  const handleCard1PointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!card1Ref.current) return;
    const rect = card1Ref.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    targetDiscRef.current = {
      x: nx * (draggingDiscRef.current ? 40 : 22),
      y: ny * (draggingDiscRef.current ? 24 : 14),
    };
  };

  const handleCard1PointerLeave = () => {
    draggingDiscRef.current = false;
    targetDiscRef.current = { x: 0, y: 0 };
  };

  const handleCard2PointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setRadarCursor({ x, y, visible: true });
    const third = rect.width / 3;
    setRadarBadgeIdx(x < third ? 0 : x < third * 2 ? 1 : 2);
  };

  const handleChartPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const p = Math.max(0.05, Math.min(0.98, (e.clientX - rect.left) / rect.width));
    setChartProgress(p);
  };

  // Compute SVG point along curve M 20 150 C 220 140, 380 80, 620 24
  const t = chartProgress;
  const cx = (1 - t) * (1 - t) * (1 - t) * 20 +
    3 * (1 - t) * (1 - t) * t * 220 +
    3 * (1 - t) * t * t * 380 +
    t * t * t * 620;
  const cy = (1 - t) * (1 - t) * (1 - t) * 150 +
    3 * (1 - t) * (1 - t) * t * 140 +
    3 * (1 - t) * t * t * 80 +
    t * t * t * 24;
  const currentScore = Math.round(39 + t * 53);

  return (
    <section className="bg-[#FFFFFF] py-20 text-[#0B0B0F] sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <span className="inline-block rounded-full bg-[#F4F5F7] px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#52525B]">
              PROTECTION MODULES
            </span>
            <h2 className="font-serif-display mt-5 text-4xl font-light leading-[1.06] text-[#0B0B0F] sm:text-5xl lg:text-[56px]">
              Security &amp; QA for
              <br />
              every part of your site
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[#52525B] sm:text-base">
            Every SiteRaksha scan runs a real mobile &amp; desktop browser crawl, checks internal
            links, inspects sitemaps for hidden spam, and delivers plain-English insights.
          </p>
        </div>

        {/* Row 1: 49.8 : 84.2 Ratio */}
        <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-[49.8fr_84.2fr]">
          {/* Card 1: Broken Link & Checkout QA */}
          <div
            ref={card1Ref}
            onPointerMove={handleCard1PointerMove}
            onPointerLeave={handleCard1PointerLeave}
            onPointerDown={() => {
              draggingDiscRef.current = true;
            }}
            onPointerUp={() => {
              draggingDiscRef.current = false;
            }}
            className="navy-dot-grid relative flex min-h-[446px] flex-col justify-between overflow-hidden bg-[#12319E] p-7 text-white select-none"
          >
            {/* Subtle White-28% Decorative Arcs */}
            <svg
              className="pointer-events-none absolute right-0 top-0 h-52 w-52 opacity-30"
              viewBox="0 0 200 200"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="200" cy="0" r="120" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
              <circle cx="200" cy="0" r="175" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
            </svg>

            <div className="relative z-10">
              <h3 className="font-serif-display text-3xl font-light text-white">
                Broken Link &amp; Checkout QA
              </h3>
              <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-white/80">
                Automatically crawling product, cart, and contact pages so customers never hit dead
                404s.
              </p>
            </div>

            {/* Interactive Spring-Physics Twin White Discs */}
            <div className="relative z-10 my-auto flex items-center justify-center py-8">
              <div
                className="relative flex items-center gap-12 transition-transform duration-75"
                style={{
                  transform: `translate3d(${discPos.x}px, ${discPos.y}px, 0)`,
                }}
              >
                {/* Connecting White Rod */}
                <div
                  className="pointer-events-none absolute left-10 right-10 top-1/2 h-[2px] -translate-y-1/2 bg-white/80"
                  aria-hidden="true"
                />
                {/* Disc 1: Shield */}
                <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-white text-[#12319E] shadow-[0_12px_32px_rgba(0,0,0,0.28)] cursor-grab active:cursor-grabbing">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M12 2L4 5.5V11.5C4 16.8 7.4 21.6 12 23C16.6 21.6 20 16.8 20 11.5V5.5L12 2Z"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <path
                      d="M9 12L11 14L15.5 9.5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                {/* Disc 2: 404 Badge */}
                <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-white font-mono text-base font-bold text-[#12319E] shadow-[0_12px_32px_rgba(0,0,0,0.28)] cursor-grab active:cursor-grabbing">
                  404
                </div>
              </div>
            </div>

            {/* Bottom Cursor-Parallax Grass */}
            <img
              src="/grass/card-hill.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full object-cover object-top opacity-85"
              style={{ transform: `translate3d(${grassShift}px, 0, 0) scale(1.06)` }}
            />
          </div>

          {/* Card 2: Malware & Casino Spam Radar */}
          <div
            onPointerMove={handleCard2PointerMove}
            onPointerLeave={() => setRadarCursor((prev) => ({ ...prev, visible: false }))}
            className="navy-dot-grid relative flex min-h-[446px] flex-col justify-between overflow-hidden bg-[#12319E] p-7 text-white"
          >
            {/* Cursor-Following Pill Badge */}
            {radarCursor.visible && (
              <div
                className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#12319E] shadow-lg"
                style={{ left: radarCursor.x, top: radarCursor.y }}
              >
                {RADAR_BADGES[radarBadgeIdx]}
              </div>
            )}

            <div className="relative z-10">
              <h3 className="font-serif-display text-3xl font-light text-white">
                Malware &amp; Casino Spam Radar
              </h3>
              <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-white/80">
                Scanning blog posts, sitemaps, and footers for hidden gambling redirects before
                Google flags your domain.
              </p>
            </div>

            {/* 3 Translucent Step Cards Connected by Animated Pulse Lines */}
            <div className="relative z-10 my-auto py-6">
              <div className="relative grid grid-cols-1 gap-3 sm:grid-cols-3">
                <svg
                  className="pointer-events-none absolute left-0 right-0 top-1/2 hidden h-6 w-full -translate-y-1/2 sm:block"
                  viewBox="0 0 600 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <line
                    x1="80"
                    y1="12"
                    x2="520"
                    y2="12"
                    stroke="rgba(255,255,255,0.65)"
                    strokeWidth="2"
                    className="animate-pulse-line"
                  />
                </svg>

                {[
                  { step: "01", title: "Crawl Sitemap", tag: "404s" },
                  { step: "02", title: "Detect Spam", tag: "casino" },
                  { step: "03", title: "Alert Founder", tag: "SSL" },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="relative z-10 border border-white/25 bg-white/10 p-4 backdrop-blur-md"
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] text-white/75">
                      <span>STEP {item.step}</span>
                      <span className="rounded-full border border-white/30 px-2 py-0.5 text-[10px] text-white">
                        {item.tag}
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm font-semibold text-white">{item.title}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {["404s", "casino", "redirects", "SSL"].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/25 bg-white/10 px-3 py-0.5 font-mono text-[11px] text-white/90"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <img
              src="/grass/card-hill.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 w-full object-cover object-bottom opacity-75"
              style={{ transform: `translate3d(${grassShift * 0.7}px, 0, 0) scale(1.06)` }}
            />
          </div>
        </div>

        {/* Row 2: Full-Width Card 3 - Mobile Speed & Core Web Vitals */}
        <div
          onPointerMove={handleChartPointerMove}
          className="navy-dot-grid relative mt-5 flex min-h-[446px] flex-col justify-between overflow-hidden bg-[#12319E] p-7 text-white sm:p-9"
        >
          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <h3 className="font-serif-display text-3xl font-light text-white sm:text-4xl">
                Mobile Speed &amp; Core Web Vitals
              </h3>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-white/80">
                Track 4G mobile loading speed and prevent slow banners from killing conversions.
              </p>
            </div>

            <div className="border border-white/25 bg-white/10 px-4 py-3 backdrop-blur-md">
              <p className="font-mono text-[11px] uppercase tracking-wider text-white/75">
                Mobile Speed Improvement
              </p>
              <div className="mt-1 flex items-baseline gap-3">
                <span className="font-serif-display text-3xl font-light text-white">
                  +53 pts
                </span>
                <span className="font-mono text-xs text-[#34D399]">
                  39 → {currentScore} / 100
                </span>
              </div>
            </div>
          </div>

          {/* Interactive Rising Trend Chart */}
          <div className="relative z-10 my-auto py-6">
            <svg
              viewBox="0 0 640 170"
              className="h-44 w-full overflow-visible"
              fill="none"
              aria-label="Mobile speed improvement chart"
            >
              <defs>
                <linearGradient id="speedFill" x1="0" y1="0" x2="0" y2="170" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path
                d="M 20 150 C 220 140, 380 80, 620 24 L 620 170 L 20 170 Z"
                fill="url(#speedFill)"
              />
              <path
                d="M 20 150 C 220 140, 380 80, 620 24"
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
              <line
                x1={cx}
                y1={cy}
                x2={cx}
                y2={170}
                stroke="rgba(255,255,255,0.45)"
                strokeDasharray="4 4"
              />
              <circle cx={cx} cy={cy} r="10" fill="rgba(255,255,255,0.28)" />
              <circle cx={cx} cy={cy} r="5.5" fill="#FDF8E8" />
            </svg>
          </div>

          <img
            src="/grass/card-grass-closeup.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full object-cover object-top opacity-75"
            style={{ transform: `translate3d(${grassShift * 1.1}px, 0, 0) scale(1.06)` }}
          />
        </div>
      </div>
    </section>
  );
}
