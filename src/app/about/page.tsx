import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7F4] text-[#18181B]">
      <Navbar />
      <main className="flex-1 py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-[#E4E4E7] bg-[#FDFCFB] p-8 sm:p-10 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">
                About SiteRaksha
              </p>
              <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#18181B]">
                Protecting Indian Business Websites Without the Tech Jargon
              </h1>
            </div>

            <p className="text-base leading-relaxed text-[#52525B]">
              SiteRaksha was founded by <strong className="text-[#18181B]">Atharav Kulshrestha</strong>{" "}
              in Agra, Uttar Pradesh, to solve a common problem faced by growing Indian businesses:
              websites silently break, slow down on mobile networks, or get injected with hidden
              gambling spam long before the business owner notices.
            </p>

            <p className="text-base leading-relaxed text-[#52525B]">
              Instead of forcing business owners to hire full-time developers or decipher complex
              monitoring dashboards, SiteRaksha runs automated weekly Monday checks and delivers a
              plain-English PDF health report straight to your inbox.
            </p>

            <div className="rounded-lg border border-[#E4E4E7] bg-[#F8F7F4] p-5 space-y-2 text-sm text-[#52525B]">
              <h2 className="font-heading text-base font-bold text-[#18181B]">
                Registered Business Details
              </h2>
              <p>
                <strong className="text-[#18181B]">Legal / Brand Name:</strong> SiteRaksha
              </p>
              <p>
                <strong className="text-[#18181B]">Founder:</strong> Atharav Kulshrestha
              </p>
              <p>
                <strong className="text-[#18181B]">Registered Address:</strong> 93A, Vivek Vihar,
                Kalwari Road, Agra, Uttar Pradesh 283105, India
              </p>
              <p>
                <strong className="text-[#18181B]">Support Email:</strong> creatorbridge17@gmail.com
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/"
                className="rounded-lg bg-[#15803D] px-5 py-2.5 text-sm font-semibold text-[#FDFCFB] hover:bg-[#166534]"
              >
                Start Free Audit
              </Link>
              <Link
                href="/contact"
                className="rounded-lg border border-[#E4E4E7] bg-[#F8F7F4] px-5 py-2.5 text-sm font-semibold text-[#18181B]"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
