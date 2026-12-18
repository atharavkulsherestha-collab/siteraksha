"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
  redirectAfterLogin?: string;
}

export function UpgradeModal({
  open,
  onClose,
  redirectAfterLogin = "/dashboard/billing?upgrade=true",
}: UpgradeModalProps) {
  const router = useRouter();
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [paymentReference, setPaymentReference] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<"RAKSHA20" | "LAUNCH20" | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!open) return null;

  const payableAmount = appliedPromo ? 119 : 149;

  const handleApplyPromo = () => {
    setPromoError(null);
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoError("Please enter a promo code.");
      return;
    }
    if (code === "RAKSHA20" || code === "LAUNCH20") {
      setAppliedPromo(code);
      setPromoInput(code);
      return;
    }
    setAppliedPromo(null);
    setPromoError("Invalid promo code. Try RAKSHA20 or LAUNCH20 for 20% OFF.");
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoInput("");
    setPromoError(null);
  };

  const submitUpgrade = async (isDemo: boolean) => {
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedUrl = websiteUrl.trim();
    if (!isDemo && !trimmedUrl) {
      setErrorMsg("Please enter your website URL, e.g., youtube.com.");
      return;
    }
    if (!isDemo && paymentReference.trim().length < 4) {
      setErrorMsg("Please enter a valid UPI Transaction ID / UTR.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        onClose();
        router.push(`/login?next=${encodeURIComponent(redirectAfterLogin)}`);
        return;
      }

      const res = await fetch("/api/upgrade-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          websiteUrl: trimmedUrl || "youtube.com",
          paymentReference: paymentReference.trim(),
          promoCode: appliedPromo ?? "",
          isDemo,
        }),
      });

      const data = await res.json();
      if (res.status === 401) {
        onClose();
        router.push(`/login?next=${encodeURIComponent(redirectAfterLogin)}`);
        return;
      }

      if (!res.ok) {
        setErrorMsg(data?.error || "Unable to activate Weekly Shield. Please try again.");
        return;
      }

      setSuccessMsg(
        data.pendingVerification
          ? `UPI reference (${data.paymentReference}) submitted for ${data.monitoredDomain}! Your Weekly Shield plan is pending verification and will be approved shortly.`
          : `Weekly Shield activated for ${data.monitoredDomain}! Plan active for 60 days.`
      );
      router.refresh();
    } catch {
      setErrorMsg("Network error while submitting upgrade request.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    submitUpgrade(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
    >
      <div className="surface-card max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4 border-b border-[#E4E4E7] pb-4">
          <div>
            <span className="inline-block rounded-full bg-[#059669] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#FDFCFB]">
              WEEKLY SHIELD INTRO OFFER
            </span>
            <h2
              id="upgrade-modal-title"
              className="mt-2 font-heading text-xl font-bold text-[#18181B]"
            >
              Upgrade to Weekly Shield
            </h2>
            <p className="mt-0.5 text-xs text-[#52525B]">
              {appliedPromo ? (
                <>
                  <span className="line-through text-[#71717A]">₹149</span>{" "}
                  <strong className="text-[#059669]">₹119</strong> for first 2 months (20% OFF),
                  auto-renews at ₹299/month thereafter.
                </>
              ) : (
                <>₹149 for first 2 months, auto-renews at ₹299/month thereafter.</>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#E4E4E7] bg-[#F8F7F4] px-2.5 py-1 text-xs font-semibold text-[#18181B] cursor-pointer"
          >
            Close
          </button>
        </div>

        {/* Promo Code Box */}
        <div className="mt-4 rounded-xl border border-[#E4E4E7] bg-[#FDFCFB] p-3.5">
          <label htmlFor="upgrade-promo-code" className="block text-xs font-semibold text-[#18181B]">
            Have a promo code?
          </label>
          <div className="mt-1.5 flex items-center gap-2">
            <input
              id="upgrade-promo-code"
              type="text"
              value={promoInput}
              disabled={Boolean(appliedPromo)}
              onChange={(e) => {
                setPromoInput(e.target.value.toUpperCase());
                if (promoError) setPromoError(null);
              }}
              placeholder="Enter RAKSHA20 or LAUNCH20"
              className="flex-1 rounded-lg border border-[#E4E4E7] bg-[#F8F7F4] px-3 py-2 font-mono text-xs uppercase text-[#18181B] placeholder:normal-case placeholder:font-sans placeholder:text-[#71717A] focus:border-[#059669] focus:outline-none disabled:opacity-70"
            />
            {appliedPromo ? (
              <button
                type="button"
                onClick={handleRemovePromo}
                className="rounded-lg border border-[#E4E4E7] bg-[#F8F7F4] px-3 py-2 text-xs font-semibold text-[#52525B] hover:text-[#18181B] cursor-pointer"
              >
                Remove
              </button>
            ) : (
              <button
                type="button"
                onClick={handleApplyPromo}
                className="rounded-lg bg-[#18181B] px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] hover:bg-[#27272A] cursor-pointer"
              >
                Apply
              </button>
            )}
          </div>
          {appliedPromo && (
            <p className="mt-2 inline-block rounded-full border border-[#059669]/30 bg-[#ECFDF5] px-3 py-1 text-[11px] font-semibold text-[#065F46]">
              Code {appliedPromo} applied: 20% OFF! Payable amount: ₹119
            </p>
          )}
          {promoError && (
            <p className="mt-1.5 text-[11px] font-medium text-[#DC2626]" role="alert">
              {promoError}
            </p>
          )}
        </div>

        {/* UPI Payment Instructions Box */}
        <div className="mt-4 rounded-xl border border-[#E4E4E7] bg-[#F8F7F4] p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#065F46]">
                UPI Payment Instructions
              </p>
              <p className="mt-1 text-xs text-[#52525B]">
                Pay <strong className="font-mono text-[#18181B]">₹{payableAmount}</strong> via UPI or
                request payment instructions at:
              </p>
              <p className="mt-1.5 font-mono text-sm font-bold text-[#18181B]">
                creatorbridge17@gmail.com (SiteRaksha)
              </p>
              <p className="mt-1 text-[11px] text-[#71717A]">
                Enter the 12-digit UTR below, or use instant demo activation for testing.
              </p>
            </div>
            <div
              className="flex h-14 w-16 shrink-0 items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#FDFCFB] font-mono text-[10px] font-bold text-[#18181B]"
              aria-hidden="true"
            >
              UPI ₹{payableAmount}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="upgrade-website-url" className="block text-xs font-semibold text-[#18181B]">
              Website URL to Monitor
            </label>
            <input
              id="upgrade-website-url"
              type="text"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="e.g., youtube.com"
              className="mt-1.5 w-full rounded-xl border border-[#E4E4E7] bg-[#F8F7F4] px-3.5 py-2.5 font-mono text-sm text-[#18181B] placeholder:font-sans placeholder:text-[#71717A] focus:border-[#059669] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="upgrade-upi-ref" className="block text-xs font-semibold text-[#18181B]">
              UPI Transaction ID / UTR
            </label>
            <input
              id="upgrade-upi-ref"
              type="text"
              value={paymentReference}
              onChange={(e) => setPaymentReference(e.target.value)}
              placeholder="Enter 12-digit UPI UTR or transaction ID"
              className="mt-1.5 w-full rounded-xl border border-[#E4E4E7] bg-[#F8F7F4] px-3.5 py-2.5 font-mono text-sm text-[#18181B] placeholder:font-sans placeholder:text-[#71717A] focus:border-[#059669] focus:outline-none"
            />
          </div>

          {errorMsg && (
            <p
              className="rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#DC2626]"
              role="alert"
            >
              {errorMsg}
            </p>
          )}

          {successMsg && (
            <div
              className="rounded-lg border border-[#059669]/30 bg-[#ECFDF5] px-3 py-2.5 text-xs font-medium text-[#065F46]"
              role="status"
            >
              {successMsg}
            </div>
          )}

          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#059669] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] shadow-xs transition-colors hover:bg-[#065F46] disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Submitting..." : "Submit UPI & Request Verification"}
            </button>
            {process.env.NODE_ENV !== "production" && (
              <button
                type="button"
                disabled={loading}
                onClick={() => submitUpgrade(true)}
                className="w-full rounded-xl border border-[#18181B] bg-[#F8F7F4] px-4 py-2.5 text-xs font-semibold text-[#18181B] transition-colors hover:bg-[#18181B] hover:text-[#FDFCFB] disabled:opacity-60 cursor-pointer"
              >
                Activate Plan Now (Demo / Local Dev Only)
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
