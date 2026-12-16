import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function PrivacyPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7F4] text-[#18181B]">
      <Navbar />
      <main className="flex-1 py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <article className="rounded-xl border border-[#E4E4E7] bg-[#FDFCFB] p-8 sm:p-10 space-y-6 text-sm leading-relaxed text-[#52525B]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">
                Legal &amp; DPDP Act 2023 Compliance
              </p>
              <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#18181B]">
                Privacy Policy
              </h1>
              <p className="mt-1 text-xs text-[#71717A]">Last updated: December 2026</p>
            </div>

            <section className="space-y-2">
              <h2 className="font-heading text-lg font-bold text-[#18181B]">
                1. Data Fiduciary Information
              </h2>
              <p>
                SiteRaksha, founded by Atharav Kulshrestha and located at 93A, Vivek Vihar, Kalwari
                Road, Agra, Uttar Pradesh 283105, India, acts as the Data Fiduciary under the
                Digital Personal Data Protection Act, 2023 (DPDP Act) and the Information Technology
                (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-lg font-bold text-[#18181B]">
                2. Personal Data We Collect
              </h2>
              <p>
                When you sign up or run a website audit, we collect your email address (via Google
                OAuth or email sign-in), the website URLs you submit for scanning, and subscription
                metadata (plan status and payment reference). We only scan publicly accessible web
                pages of the domain you submit.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-lg font-bold text-[#18181B]">
                3. Purpose of Processing
              </h2>
              <p>
                Your data is used strictly to authenticate your account, enforce the 2 free website
                audit limit per account and domain, generate your PDF health reports, and deliver
                weekly Monday email alerts when enabled.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-lg font-bold text-[#18181B]">
                4. Cookies &amp; Consent
              </h2>
              <p>
                Essential cookies are used solely for authentication session management. Optional
                non-essential cookies are only enabled if you click Accept on our Cookie Consent
                Banner.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-lg font-bold text-[#18181B]">
                5. Your Rights &amp; Grievance Officer
              </h2>
              <p>
                You may request access, correction, or erasure of your personal data at any time by
                contacting our Grievance Officer:
              </p>
              <p className="rounded-lg border border-[#E4E4E7] bg-[#F8F7F4] p-4 text-xs text-[#18181B]">
                Grievance Officer: Atharav Kulshrestha (Founder, SiteRaksha) | Email:
                creatorbridge17@gmail.com | Address: 93A, Vivek Vihar,
                Kalwari Road, Agra, Uttar Pradesh 283105, India. Complaints are acknowledged within
                48 hours and resolved within 30 days.
              </p>
            </section>
          </article>
        </div>
      </main>
      <Footer />
    </div>
  );
}
