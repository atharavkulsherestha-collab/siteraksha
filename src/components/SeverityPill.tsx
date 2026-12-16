type SeverityLevel = "CRITICAL" | "WARNING" | "PASSED";

interface SeverityPillProps {
  level: SeverityLevel;
  label?: string;
}

const styles: Record<SeverityLevel, string> = {
  CRITICAL:
    "border-[#DC2626]/30 bg-[#FEF2F2] text-[#DC2626] dark:bg-[#DC2626]/15 dark:text-[#FCA5A5]",
  WARNING:
    "border-[#D97706]/30 bg-[#FFFBEB] text-[#B45309] dark:bg-[#D97706]/15 dark:text-[#FCD34D]",
  PASSED:
    "border-[#059669]/30 bg-[#ECFDF5] text-[#065F46] dark:bg-[#059669]/15 dark:text-[#6EE7B7]",
};

const dotColors: Record<SeverityLevel, string> = {
  CRITICAL: "bg-[#DC2626]",
  WARNING: "bg-[#D97706]",
  PASSED: "bg-[#059669]",
};

export function SeverityPill({ level, label }: SeverityPillProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-wide uppercase ${styles[level]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColors[level]}`} aria-hidden="true" />
      <span>{label ?? level}</span>
    </span>
  );
}
