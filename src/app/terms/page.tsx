import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-page text-primary">
      <Navbar />
      <main className="flex-1 py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <article className="surface-card rounded-2xl p-8 sm:p-10 space-y-6 text-sm leading-relaxed text-secondary">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#059669]">
                Legal
              </p>
              <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-primary">
                Terms &amp; Conditions
              </h1>
              <p className="mt-1 font-mono text-xs text-secondary">Last updated: December 2026</p>
            </div>

            <section className="space-y-2">
              <h2 className="font-heading text-lg font-bold text-primary">
                1. Acceptance of Terms
              </h2>
              <p>
                By accessing or using SiteRaksha (operated by Atharav Kulshrestha, 93A, Vivek Vihar,
                Kalwari Road, Agra, Uttar Pradesh 283105, India), you agree to be bound by these
                Terms &amp; Conditions.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-lg font-bold text-primary">
                2. Free Trial Policy (On-Screen Reports Only)
              </h2>
              <p>
                Every registered account receives up to 2 free full website audits. To prevent
                abuse, each domain name may also be scanned at most 2 times on free trials across
                all accounts. Free tier users receive on-screen diagnostic reports only; downloadable
                PDF reports and automated weekly email reports are excluded from the free tier. You
                must only submit domains that you own or are authorized to audit.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-lg font-bold text-primary">
                3. Weekly Shield Subscription &amp; Pricing
              </h2>
              <p>
                The Weekly Shield plan is offered at an introductory price of ₹149 for the first 2
                months, and auto-renews at ₹299/month thereafter for monitoring 1 website. Weekly
                Shield includes automated weekly Monday scans, weekly email delivery with attached
                PDF reports, exact broken and error page URLs, and captured mobile and desktop
                screenshots. You may cancel anytime before your next billing cycle.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-lg font-bold text-primary">
                4. Upcoming Bug Fix Pack (₹499 for 2 Bug Fixes)
              </h2>
              <p>
                The Bug Fix Pack (₹499 for 2 Website Bug Fixes) is listed as an upcoming service
                (Coming Soon) and is not currently available for checkout. Availability and service
                terms will be published prior to launch.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-lg font-bold text-primary">
                5. Limitation of Liability
              </h2>
              <p>
                SiteRaksha provides automated diagnostic reports for informational purposes. While
                we strive for high accuracy, we do not guarantee that every security vulnerability or
                broken link on third-party hosting environments will be detected.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-lg font-bold text-primary">
                6. Governing Law &amp; Jurisdiction
              </h2>
              <p>
                These Terms &amp; Conditions are governed by the laws of India. Any disputes arising
                out of or in connection with SiteRaksha shall be subject to the exclusive
                jurisdiction of the Courts of Agra, Uttar Pradesh, India.
              </p>
            </section>
          </article>
        </div>
      </main>
      <Footer />
    </div>
  );
}
