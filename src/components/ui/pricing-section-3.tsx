"use client";

import { useState } from "react";
import Link from "next/link";
import NumberFlow from "@number-flow/react";
import { CheckCheck } from "lucide-react";
import { motion } from "motion/react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { TimelineContent } from "@/components/ui/timeline-animation";
import { VerticalCutReveal } from "@/components/ui/vertical-cut-reveal";

interface PricingSection3Props {
  onUpgradeClick: () => void;
}

interface PlanItem {
  name: string;
  badge?: string;
  popular?: boolean;
  comingSoon?: boolean;
  introPrice: number;
  standardPrice: number;
  introPeriod: string;
  standardPeriod: string;
  subtitle: string;
  includesTitle: string;
  features: string[];
  ctaLabel: string;
}

const PLANS: PlanItem[] = [
  {
    name: "Free Trial",
    introPrice: 0,
    standardPrice: 0,
    introPeriod: "/ 2 free audits",
    standardPeriod: "/ 2 free audits",
    subtitle: "Test SiteRaksha on your website with 2 free on-screen audits.",
    includesTitle: "Free includes:",
    features: [
      "2 Free Website Audits (per account & domain)",
      "Broken 404 & Checkout Link Detection",
      "Casino & Malware SEO Spam Scan",
      "On-screen diagnostic report (no PDF download)",
    ],
    ctaLabel: "Start Free Scan",
  },
  {
    name: "Weekly Shield",
    badge: "Most Popular",
    popular: true,
    introPrice: 149,
    standardPrice: 299,
    introPeriod: "for first 2 months",
    standardPeriod: "/ month thereafter",
    subtitle:
      "Automated Monday scans with full PDF reports, screenshots & error URLs.",
    includesTitle: "Everything in Free Trial, plus:",
    features: [
      "Automated Weekly Monday Audits",
      "Downloadable & Emailed PDF Reports",
      "Exact Broken Page URLs & Mobile/Desktop Screenshots",
      "Priority Email Alerts",
    ],
    ctaLabel: "Upgrade to Weekly Shield",
  },
  {
    name: "Bug Fix Pack",
    badge: "Coming Soon",
    comingSoon: true,
    introPrice: 499,
    standardPrice: 499,
    introPeriod: "/ 2 bug fixes",
    standardPeriod: "/ 2 bug fixes",
    subtitle:
      "Hands-on technical cleanup and bug fixes by our engineering team.",
    includesTitle: "Upcoming add-on:",
    features: [
      "2 Website Bug or Malware Fixes",
      "Broken Link & Checkout Repair",
      "Post-Fix Verification Audit",
      "Direct Developer Support",
    ],
    ctaLabel: "Coming Soon",
  },
];

export function PricingSection3({ onUpgradeClick }: PricingSection3Props) {
  const [billingView, setBillingView] = useState<"intro" | "standard">("intro");

  return (
    <section
      id="pricing"
      className="relative overflow-hidden border-t border-[#E4E4E7] bg-[#F8FAFC] py-20 text-[#0B0B0F] sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto max-w-3xl text-center">
          <TimelineContent animationNum={0}>
            <span className="inline-block rounded-full border border-[#E4E4E7] bg-white px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#52525B]">
              TRANSPARENT INR PRICING
            </span>
          </TimelineContent>

          <h2 className="font-serif-display mt-5 text-4xl font-light leading-[1.08] text-[#0B0B0F] sm:text-5xl">
            <VerticalCutReveal>
              Simple website protection built for Indian businesses
            </VerticalCutReveal>
          </h2>

          <TimelineContent animationNum={1}>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#52525B] sm:text-base">
              Start with 2 free on-screen audits. Upgrade to Weekly Shield for automated Monday PDF
              reports with full error URLs and screenshots.
            </p>
          </TimelineContent>

          {/* Top Billing Clarity Switch Pill */}
          <TimelineContent animationNum={2} className="mt-8 flex justify-center">
            <div className="inline-flex items-center rounded-full border border-[#E4E4E7] bg-white p-1 shadow-xs">
              {(
                [
                  { id: "intro", label: "Intro Offer (2 Mos)" },
                  { id: "standard", label: "Standard Monthly" },
                ] as const
              ).map((tab) => {
                const active = billingView === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setBillingView(tab.id)}
                    className={`relative rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer sm:px-5 ${
                      active ? "text-white" : "text-[#52525B] hover:text-[#0B0B0F]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="pricing-switch-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-full bg-[#0B0B0F]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </TimelineContent>
        </div>

        {/* 3-Card Pricing Grid */}
        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
          {PLANS.map((plan, idx) => {
            const isPopular = Boolean(plan.popular);
            const isComingSoon = Boolean(plan.comingSoon);
            const displayPrice =
              billingView === "intro" ? plan.introPrice : plan.standardPrice;
            const displayPeriod =
              billingView === "intro" ? plan.introPeriod : plan.standardPeriod;

            return (
              <TimelineContent
                key={plan.name}
                animationNum={idx + 2}
                className="flex"
              >
                <Card
                  style={
                    isPopular
                      ? {
                          backgroundColor: "#0B0B0F",
                          color: "#FFFFFF",
                          borderColor: "#0B0B0F",
                        }
                      : undefined
                  }
                  className={`flex w-full flex-col justify-between transition-all duration-200 ${
                    isPopular
                      ? "border-2 !border-[#0B0B0F] !bg-[#0B0B0F] !text-[#FFFFFF] shadow-2xl lg:-my-2"
                      : "border-[#E4E4E7] bg-white text-[#0B0B0F] hover:border-[#1B48E8]/40"
                  }`}
                >
                  <CardContent className="p-7">
                    <div className="flex items-center justify-between gap-2">
                      <h3
                        className={`font-serif-display text-2xl font-normal ${
                          isPopular ? "text-white" : "text-[#0B0B0F]"
                        }`}
                      >
                        {plan.name}
                      </h3>
                      {plan.badge && (
                        <span
                          className={`rounded-full px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                            isPopular
                              ? "bg-[#10B981] text-[#052E16]"
                              : "bg-[#F4F5F7] text-[#52525B]"
                          }`}
                        >
                          {plan.badge}
                        </span>
                      )}
                    </div>

                    <p
                      className={`mt-2.5 min-h-[42px] text-sm leading-relaxed ${
                        isPopular ? "text-[#E5E7EB]" : "text-[#52525B]"
                      }`}
                    >
                      {plan.subtitle}
                    </p>

                    <div className="mt-6 flex items-baseline gap-2 border-b border-current/15 pb-6">
                      <span
                        className={`font-serif-display text-4xl font-light tracking-tight sm:text-5xl ${
                          isPopular ? "text-[#FFFFFF]" : "text-[#0B0B0F]"
                        }`}
                      >
                        ₹
                        <NumberFlow
                          value={displayPrice}
                          format={{ maximumFractionDigits: 0 }}
                        />
                      </span>
                      <span
                        className={`font-mono text-xs ${
                          isPopular ? "text-[#E5E7EB]" : "text-[#71717A]"
                        }`}
                      >
                        {displayPeriod}
                      </span>
                    </div>

                    {isPopular && (
                      <p className="mt-3 font-mono text-[11px] text-[#34D399]">
                        Intro ₹149 for 2 months, auto-renews at ₹299/month thereafter
                      </p>
                    )}

                    <p
                      className={`mt-5 text-xs font-semibold uppercase tracking-wider ${
                        isPopular ? "text-[#FFFFFF]" : "text-[#0B0B0F]"
                      }`}
                    >
                      {plan.includesTitle}
                    </p>

                    <ul className="mt-4 space-y-3">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5 text-sm">
                          <CheckCheck
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              isPopular
                                ? "text-[#34D399]"
                                : isComingSoon
                                ? "text-[#71717A]"
                                : "text-[#1B48E8]"
                            }`}
                            aria-hidden="true"
                          />
                          <span
                            className={isPopular ? "text-[#E5E7EB]" : "text-[#3F3F46]"}
                          >
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>

                  <CardFooter className="p-7 pt-0">
                    {isPopular ? (
                      <button
                        type="button"
                        onClick={onUpgradeClick}
                        className="w-full rounded-xl bg-[#10B981] px-5 py-3.5 text-sm font-semibold text-[#052E16] transition-colors hover:bg-[#34D399] cursor-pointer"
                      >
                        {plan.ctaLabel}
                      </button>
                    ) : isComingSoon ? (
                      <button
                        type="button"
                        disabled
                        className="w-full rounded-xl border border-[#E4E4E7] bg-[#F4F5F7] px-5 py-3.5 text-sm font-semibold text-[#71717A] cursor-not-allowed"
                      >
                        {plan.ctaLabel}
                      </button>
                    ) : (
                      <Link
                        href="/login"
                        prefetch={true}
                        className="block w-full rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] px-5 py-3.5 text-center text-sm font-semibold text-[#0B0B0F] transition-colors hover:bg-[#F4F5F7]"
                      >
                        {plan.ctaLabel}
                      </Link>
                    )}
                  </CardFooter>
                </Card>
              </TimelineContent>
            );
          })}
        </div>

        <p className="mt-8 text-center text-xs text-[#71717A]">
          Strict No Refund policy after plan activation. Cancel anytime before the next billing
          cycle.
        </p>
      </div>
    </section>
  );
}
