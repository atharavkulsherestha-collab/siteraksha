"use client";

import { useEffect, useState } from "react";

interface ScoreGaugeProps {
  score: number | null;
  label: string;
  sublabel?: string;
  size?: number;
}

export function ScoreGauge({ score, label, sublabel, size = 76 }: ScoreGaugeProps) {
  const radius = (size - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = score !== null ? Math.max(0, Math.min(100, score)) : 0;
  const [animatedOffset, setAnimatedOffset] = useState(circumference);

  useEffect(() => {
    const targetOffset = circumference - (clamped / 100) * circumference;
    const frame = requestAnimationFrame(() => {
      setAnimatedOffset(score !== null ? targetOffset : circumference);
    });
    return () => cancelAnimationFrame(frame);
  }, [circumference, clamped, score]);

  const strokeColor =
    score === null
      ? "#A1A1AA"
      : clamped >= 75
      ? "#059669"
      : clamped >= 50
      ? "#D97706"
      : "#DC2626";

  const textColor =
    score === null
      ? "text-secondary"
      : clamped >= 75
      ? "text-[#059669]"
      : clamped >= 50
      ? "text-[#D97706]"
      : "text-[#DC2626]";

  return (
    <div className="flex items-center gap-3.5">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          aria-hidden="true"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            className="stroke-[#E4E4E7] dark:stroke-[#27272A]"
            strokeWidth="6"
          />
          {score !== null && (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={strokeColor}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={animatedOffset}
              className="transition-[stroke-dashoffset] duration-700 ease-out"
            />
          )}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-mono text-base font-semibold tabular-nums ${textColor}`}>
            {score !== null ? score : "N/A"}
          </span>
        </div>
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-primary">{label}</p>
        {sublabel && <p className="mt-0.5 font-mono text-[11px] text-secondary">{sublabel}</p>}
      </div>
    </div>
  );
}
