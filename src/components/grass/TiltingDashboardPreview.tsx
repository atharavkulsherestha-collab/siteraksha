"use client";

import { PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from "react";

interface NodePos {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  x: number;
  y: number;
}

const INITIAL_NODES: NodePos[] = [
  {
    id: "trigger",
    title: "Trigger: Monday 9 AM Scan",
    subtitle: "Automated Cron Watchdog",
    tag: "CRON",
    x: 34,
    y: 54,
  },
  {
    id: "links",
    title: "Check 404 & Checkout Links",
    subtitle: "15/15 internal URLs verified",
    tag: "200 OK",
    x: 270,
    y: 120,
  },
  {
    id: "malware",
    title: "Scan Sitemap for Casino Spam",
    subtitle: "Blog, footer & XML clean",
    tag: "CLEAN",
    x: 520,
    y: 58,
  },
];

const SIDEBAR_ITEMS = [
  { label: "Live Audits", active: true },
  { label: "Broken 404s", active: false },
  { label: "Malware Shield", active: false },
  { label: "Weekly PDF", active: false },
];

export function TiltingDashboardPreview() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 2, ry: -2 });
  const targetTiltRef = useRef({ rx: 2, ry: -2 });
  const [zoom, setZoom] = useState(80);
  const [nodes, setNodes] = useState<NodePos[]>(INITIAL_NODES);
  const draggingRef = useRef<{ id: string; startX: number; startY: number; origX: number; origY: number } | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const onMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      targetTiltRef.current = {
        rx: -ny * 4,
        ry: nx * 4.5,
      };
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });

    let rafId = 0;
    const tick = () => {
      setTilt((prev) => ({
        rx: prev.rx + (targetTiltRef.current.rx - prev.rx) * 0.08,
        ry: prev.ry + (targetTiltRef.current.ry - prev.ry) * 0.08,
      }));
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, []);

  const handleNodePointerDown = (
    e: ReactPointerEvent<HTMLDivElement>,
    node: NodePos
  ) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    draggingRef.current = {
      id: node.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: node.x,
      origY: node.y,
    };
  };

  const handleNodePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = draggingRef.current;
    if (!drag) return;
    const scale = zoom / 100;
    const dx = (e.clientX - drag.startX) / scale;
    const dy = (e.clientY - drag.startY) / scale;
    setNodes((prev) =>
      prev.map((n) =>
        n.id === drag.id
          ? {
              ...n,
              x: Math.max(12, Math.min(590, drag.origX + dx)),
              y: Math.max(16, Math.min(200, drag.origY + dy)),
            }
          : n
      )
    );
  };

  const handleNodePointerUp = () => {
    draggingRef.current = null;
  };

  const n0 = nodes[0];
  const n1 = nodes[1];
  const n2 = nodes[2];

  const curvePath = (a: NodePos, b: NodePos) => {
    const x1 = a.x + 195;
    const y1 = a.y + 36;
    const x2 = b.x;
    const y2 = b.y + 36;
    const cx = (x1 + x2) / 2;
    return `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;
  };

  return (
    <div
      ref={containerRef}
      className="mx-auto w-full max-w-[1040px] px-4"
      style={{ perspective: "1600px" }}
    >
      <div
        className="overflow-hidden border border-[#E4E4E7] bg-[#FFFFFF] text-[#0B0B0F] shadow-[0_32px_80px_rgba(9,16,45,0.38)]"
        style={{
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        <div className="grid grid-cols-1 md:grid-cols-[210px_1fr]">
          {/* Left Sidebar */}
          <aside className="hidden border-r border-[#E4E4E7] bg-[#FAFAFB] p-4 md:block">
            <div className="flex items-center gap-2 border-b border-[#E4E4E7] pb-3">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1B48E8] text-[10px] font-bold text-white">
                S
              </span>
              <span className="text-xs font-semibold tracking-tight text-[#0B0B0F]">
                SiteRaksha
              </span>
            </div>

            <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#71717A]">
              OVERVIEW
            </p>
            <ul className="mt-2 space-y-1">
              {SIDEBAR_ITEMS.map((item) => (
                <li
                  key={item.label}
                  className={`flex items-center justify-between px-2.5 py-1.5 text-xs font-medium ${
                    item.active
                      ? "bg-[#1B48E8]/10 text-[#1B48E8] font-semibold"
                      : "text-[#52525B]"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.active && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1B48E8]" />
                  )}
                </li>
              ))}
            </ul>
          </aside>

          {/* Main Workspace */}
          <div className="flex flex-col">
            {/* Top Breadcrumb Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E4E7] bg-[#FFFFFF] px-4 py-2.5">
              <div className="flex items-center gap-2 font-mono text-[11px] text-[#52525B]">
                <span>Projects</span>
                <span>/</span>
                <span>Storefront</span>
                <span>/</span>
                <span className="font-semibold text-[#0B0B0F]">Weekly Audit</span>
              </div>

              <div className="flex items-center gap-1.5 font-mono text-[11px]">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(60, z - 10))}
                  className="border border-[#E4E4E7] bg-[#FAFAFB] px-2 py-0.5 text-[#0B0B0F] hover:bg-[#EFEFF1] cursor-pointer"
                  aria-label="Zoom out"
                >
                  −
                </button>
                <span className="px-1.5 text-[#52525B] tabular-nums">{zoom}%</span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(110, z + 10))}
                  className="border border-[#E4E4E7] bg-[#FAFAFB] px-2 py-0.5 text-[#0B0B0F] hover:bg-[#EFEFF1] cursor-pointer"
                  aria-label="Zoom in"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(80);
                    setNodes(INITIAL_NODES);
                  }}
                  className="ml-1 border border-[#E4E4E7] bg-[#FAFAFB] px-2 py-0.5 text-[#52525B] hover:text-[#0B0B0F] cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Dot-Grid Work Canvas */}
            <div className="canvas-dot-grid relative h-[265px] overflow-hidden bg-[#EFEFF1] sm:h-[290px]">
              <div
                className="relative h-full w-full origin-top-left transition-transform duration-150"
                style={{ transform: `scale(${zoom / 100})` }}
              >
                {/* Animated Dashed Orange S-Curves */}
                <svg
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  viewBox="0 0 820 300"
                  fill="none"
                >
                  <path
                    d={curvePath(n0, n1)}
                    stroke="#E8853A"
                    strokeWidth="2.2"
                    className="animate-dash-flow"
                  />
                  <path
                    d={curvePath(n1, n2)}
                    stroke="#E8853A"
                    strokeWidth="2.2"
                    className="animate-dash-flow"
                  />
                </svg>

                {/* Draggable Workflow Check Nodes */}
                {nodes.map((node) => (
                  <div
                    key={node.id}
                    onPointerDown={(e) => handleNodePointerDown(e, node)}
                    onPointerMove={handleNodePointerMove}
                    onPointerUp={handleNodePointerUp}
                    style={{ left: `${node.x}px`, top: `${node.y}px` }}
                    className="absolute w-[196px] select-none border border-[#D4D4D8] bg-[#FFFFFF] p-3 shadow-sm transition-shadow hover:border-[#1B48E8] hover:shadow-md cursor-grab active:cursor-grabbing"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold text-[#1B48E8]">
                        {node.tag}
                      </span>
                      <span className="h-2 w-2 rounded-full bg-[#059669]" />
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-[#0B0B0F]">
                      {node.title}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-[#71717A]">
                      {node.subtitle}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
