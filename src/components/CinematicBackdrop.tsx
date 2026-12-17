"use client";

import { useEffect, useRef } from "react";

interface WaveRibbon {
  amplitude: number;
  frequency: number;
  speed: number;
  phase: number;
  yOffset: number;
  color: string;
  glow: string;
  lineWidth: number;
}

interface EnergyNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  color: string;
}

const RIBBONS: WaveRibbon[] = [
  {
    amplitude: 58,
    frequency: 0.0022,
    speed: 0.014,
    phase: 0,
    yOffset: 0.34,
    color: "rgba(16, 185, 129, 0.42)",
    glow: "rgba(16, 185, 129, 0.55)",
    lineWidth: 2.2,
  },
  {
    amplitude: 74,
    frequency: 0.0017,
    speed: -0.011,
    phase: 1.8,
    yOffset: 0.46,
    color: "rgba(6, 182, 212, 0.36)",
    glow: "rgba(6, 182, 212, 0.48)",
    lineWidth: 2,
  },
  {
    amplitude: 46,
    frequency: 0.0028,
    speed: 0.018,
    phase: 3.4,
    yOffset: 0.58,
    color: "rgba(52, 211, 153, 0.32)",
    glow: "rgba(52, 211, 153, 0.45)",
    lineWidth: 1.6,
  },
  {
    amplitude: 86,
    frequency: 0.0014,
    speed: 0.009,
    phase: 4.9,
    yOffset: 0.72,
    color: "rgba(16, 185, 129, 0.24)",
    glow: "rgba(16, 185, 129, 0.35)",
    lineWidth: 1.4,
  },
];

export function CinematicBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const nodes: EnergyNode[] = Array.from({ length: 28 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.35 - 0.12,
      radius: 1.2 + (i % 3) * 0.8,
      alpha: 0.25 + (i % 5) * 0.12,
      color: i % 2 === 0 ? "#10B981" : "#06B6D4",
    }));

    let mouseX = width * 0.5;
    let mouseY = height * 0.35;
    let targetMouseX = mouseX;
    let targetMouseY = mouseY;
    let scrollBoost = 0;
    let lastScrollY = window.scrollY;
    let time = 0;
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetMouseX = e.clientX;
      targetMouseY = e.clientY;
    };

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = Math.abs(currentY - lastScrollY);
      lastScrollY = currentY;
      scrollBoost = Math.min(scrollBoost + delta * 0.015, 2.4);
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Smoothly interpolate cursor & decay scroll boost
      mouseX += (targetMouseX - mouseX) * 0.06;
      mouseY += (targetMouseY - mouseY) * 0.06;
      scrollBoost *= 0.94;

      const speedMultiplier = 1 + scrollBoost;
      time += 0.016 * speedMultiplier;

      // 1. Volumetric Aurora Spotlight Beams following cursor subtly
      const beamGrad = ctx.createRadialGradient(
        mouseX,
        mouseY,
        20,
        mouseX,
        mouseY,
        Math.max(width, height) * 0.55
      );
      beamGrad.addColorStop(0, "rgba(16, 185, 129, 0.14)");
      beamGrad.addColorStop(0.4, "rgba(6, 182, 212, 0.06)");
      beamGrad.addColorStop(1, "rgba(5, 6, 9, 0)");
      ctx.fillStyle = beamGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Multi-layered 3D Sine-Wave Silk Ribbons
      for (let r = 0; r < RIBBONS.length; r++) {
        const ribbon = RIBBONS[r];
        const baseY = height * ribbon.yOffset;
        const step = width > 900 ? 18 : 24;

        ctx.save();
        ctx.beginPath();
        ctx.shadowBlur = 18;
        ctx.shadowColor = ribbon.glow;
        ctx.strokeStyle = ribbon.color;
        ctx.lineWidth = ribbon.lineWidth;

        for (let x = 0; x <= width + step; x += step) {
          const distToMouse = Math.hypot(x - mouseX, baseY - mouseY);
          const ripple =
            distToMouse < 280
              ? Math.sin((280 - distToMouse) * 0.03 - time * 4) *
                ((280 - distToMouse) / 280) *
                26
              : 0;

          const wave1 = Math.sin(
            x * ribbon.frequency + time * ribbon.speed * 60 + ribbon.phase
          );
          const wave2 = Math.cos(
            x * ribbon.frequency * 0.65 - time * ribbon.speed * 42 + r
          );
          const y =
            baseY +
            wave1 * ribbon.amplitude +
            wave2 * (ribbon.amplitude * 0.35) +
            ripple;

          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();

        // Subtle silk fill beneath each ribbon
        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.closePath();
        const fillGrad = ctx.createLinearGradient(0, baseY - 60, 0, height);
        fillGrad.addColorStop(
          0,
          r % 2 === 0 ? "rgba(16, 185, 129, 0.05)" : "rgba(6, 182, 212, 0.04)"
        );
        fillGrad.addColorStop(1, "rgba(5, 6, 9, 0)");
        ctx.shadowBlur = 0;
        ctx.fillStyle = fillGrad;
        ctx.fill();
        ctx.restore();
      }

      // 3. Glowing Energy Nodes
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        node.x += node.vx * speedMultiplier;
        node.y += node.vy * speedMultiplier;

        if (node.x < -10) node.x = width + 10;
        if (node.x > width + 10) node.x = -10;
        if (node.y < -10) node.y = height + 10;
        if (node.y > height + 10) node.y = -10;

        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fillStyle = node.color;
        ctx.globalAlpha = node.alpha;
        ctx.shadowBlur = 10;
        ctx.shadowColor = node.color;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Top Emerald/Cyan Aurora Mesh */}
      <div className="aurora-mesh opacity-60 dark:opacity-100" />

      {/* 60fps HTML5 Canvas 3D Fluid Wave & Aurora Stream */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full opacity-35 dark:opacity-90"
      />

      {/* Subtle Perspective Wireframe Grid */}
      <div className="cinematic-grid opacity-25 dark:opacity-55" />
    </div>
  );
}
