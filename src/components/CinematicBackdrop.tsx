"use client";

import { useEffect, useRef } from "react";

const DUST_PARTICLES = [
  { left: "12%", top: "18%", delay: "0s", size: 2 },
  { left: "26%", top: "42%", delay: "1.4s", size: 2.5 },
  { left: "44%", top: "24%", delay: "2.8s", size: 2 },
  { left: "63%", top: "15%", delay: "0.7s", size: 3 },
  { left: "78%", top: "36%", delay: "2.1s", size: 2 },
  { left: "88%", top: "22%", delay: "3.5s", size: 2.5 },
  { left: "34%", top: "68%", delay: "1.9s", size: 2 },
  { left: "71%", top: "64%", delay: "4.1s", size: 2 },
];

export function CinematicBackdrop() {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    const handleMove = (e: MouseEvent) => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        if (!gridRef.current) return;
        const x = (e.clientX / window.innerWidth - 0.5) * 14;
        const y = (e.clientY / window.innerHeight - 0.5) * 10;
        gridRef.current.style.transform = `perspective(900px) rotateX(62deg) translate3d(${x}px, ${y}px, 0)`;
      });
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Breathing Emerald / Cyan Aurora Mesh */}
      <div
        className="aurora-mesh absolute left-1/2 -top-36 h-[460px] w-[880px] rounded-full blur-3xl opacity-0 dark:opacity-65"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(5, 150, 105, 0.24) 0%, rgba(6, 182, 212, 0.12) 45%, transparent 75%)",
        }}
      />

      {/* Wireframe Perspective Grid */}
      <div className="absolute inset-x-0 top-0 h-[420px] overflow-hidden opacity-25 dark:opacity-35 [mask-image:linear-gradient(to_bottom,black,transparent)]">
        <div
          ref={gridRef}
          className="h-[600px] w-[140%] -ml-[20%] transition-transform duration-300 ease-out"
          style={{
            transform: "perspective(900px) rotateX(62deg)",
            backgroundImage:
              "linear-gradient(to right, var(--border-hairline) 1px, transparent 1px), linear-gradient(to bottom, var(--border-hairline) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      {/* Drifting Cyber-Dust Particles */}
      {DUST_PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="cyber-dust absolute hidden dark:block rounded-full bg-[#34D399]/60"
          style={{
            left: p.left,
            top: p.top,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
}
