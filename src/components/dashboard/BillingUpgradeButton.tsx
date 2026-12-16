"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { UpgradeModal } from "@/components/UpgradeModal";

function BillingUpgradeInner() {
  const searchParams = useSearchParams();
  const shouldAutoOpen = searchParams.get("upgrade") === "true";
  const [open, setOpen] = useState(shouldAutoOpen);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-xl bg-[#059669] px-5 py-2.5 text-sm font-semibold text-[#FDFCFB] shadow-xs transition-colors hover:bg-[#065F46] cursor-pointer"
      >
        Upgrade to Weekly Shield (₹149 for 2 months, then ₹299/mo)
      </button>
      <UpgradeModal
        open={open}
        onClose={() => setOpen(false)}
        redirectAfterLogin="/dashboard/billing?upgrade=true"
      />
    </>
  );
}

export function BillingUpgradeButton() {
  return (
    <Suspense
      fallback={
        <button
          type="button"
          className="rounded-xl bg-[#059669] px-5 py-2.5 text-sm font-semibold text-[#FDFCFB] opacity-75"
        >
          Upgrade to Weekly Shield (₹149 for 2 months, then ₹299/mo)
        </button>
      }
    >
      <BillingUpgradeInner />
    </Suspense>
  );
}
