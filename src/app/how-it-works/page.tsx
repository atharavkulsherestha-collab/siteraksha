import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { HowItWorks } from "@/components/HowItWorks";
import { Footer } from "@/components/Footer";

const architectureChecks = [
  {
    title: "Mobile & Desktop Headless Browser Crawl",
    detail:
      "SiteRaksha opens your live website in real Chromium viewports (390px mobile and 1280px desktop) to measure actual load times, detect horizontal layout overflow, and capture JavaScript console errors.",
  },
  {
    title: "Internal Link & 404 Verification",
    detail:
      "We collect internal links from your homepage and verify their HTTP status codes so broken product pages, missing PDFs, and dead contact links are caught early.",
  },
  {
    title: "Hidden SEO Spam & Hack Detection",
    detail:
      "Our scanner inspects your DOM, footer links, /blog, and /sitemap.xml for unauthorized gambling, casino, and betting spam injections that often go unnoticed by business owners.",
  },
  {
    title: "Google PageSpeed & Gemini AI Plain-English Summary",
    detail:
      "Performance, SEO, and Accessibility scores from Google PageSpeed Insights are translated into plain-English action items and exported as a clean PDF report.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7F4] text-[#18181B]">
      <Navbar />
      <main className="flex-1">
        <section className="border-b border-[#E4E4E7] bg-[#F8F7F4] py-14 sm:py-18">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">
              How SiteRaksha Works
            </p>
            <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#18181B] sm:text-4xl">
              Automated Website Audits Built for Non-Technical Business Owners
            </h1>
            <p className="mt-3 max-w-2xl text-base text-[#52525B]">
              Understand how our scanner inspects your website every Monday morning and delivers a
              plain-English PDF health report to your inbox.
            </p>
          </div>
        </section>

        <HowItWorks />

        <section className="border-b border-[#E4E4E7] bg-[#F8F7F4] py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-heading text-2xl font-bold tracking-tight text-[#18181B]">
              Automated Scanner Architecture
            </h2>
            <p className="mt-2 text-sm text-[#52525B]">
              Every scan runs four independent diagnostic layers before generating your PDF report.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {architectureChecks.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-[#E4E4E7] bg-[#FDFCFB] p-6"
                >
                  <h3 className="font-heading text-lg font-bold text-[#18181B]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#52525B]">{item.detail}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/"
                className="rounded-lg bg-[#15803D] px-5 py-2.5 text-sm font-semibold text-[#FDFCFB] hover:bg-[#166534]"
              >
                Run Your Free Audit
              </Link>
              <Link
                href="/sample-report"
                className="rounded-lg border border-[#E4E4E7] bg-[#FDFCFB] px-5 py-2.5 text-sm font-semibold text-[#18181B] hover:bg-[#F3F1EC]"
              >
                Inspect Sample Report
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
