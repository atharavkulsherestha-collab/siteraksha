import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function RefundPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7F4] text-[#18181B]">
      <Navbar />
      <main className="flex-1 py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <article className="rounded-xl border border-[#E4E4E7] bg-[#FDFCFB] p-8 sm:p-10 space-y-6 text-sm leading-relaxed text-[#52525B]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">
                Billing &amp; Compliance
              </p>
              <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#18181B]">
                Refund &amp; Cancellation Policy
              </h1>
              <p className="mt-1 text-xs text-[#71717A]">Last updated: December 2026</p>
            </div>

            <section className="space-y-2">
              <h2 className="font-heading text-lg font-bold text-[#18181B]">
                1. Strict No Refund Policy
              </h2>
              <p>
                SiteRaksha follows a strict No Refund Policy once a Weekly Shield subscription plan
                is activated. Every user receives 2 free full website audits before paying so they
                can test our speed checks, 404 link scanner, spam detection, and PDF reports prior
                to purchasing a subscription.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-lg font-bold text-[#18181B]">
                2. Subscription Cancellation
              </h2>
              <p>
                You can cancel your Weekly Shield subscription at any time before your next billing
                cycle to stop future renewals (₹299/month after the ₹149 2-month intro period).
                Upon cancellation, your plan remains active until the end of the current paid
                period.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-lg font-bold text-[#18181B]">
                3. Billing Support
              </h2>
              <p>
                For any billing or cancellation assistance, contact Atharav Kulshrestha at
                creatorbridge17@gmail.com or via our Contact Us page.
              </p>
            </section>
          </article>
        </div>
      </main>
      <Footer />
    </div>
  );
}
