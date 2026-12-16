import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { HeroAndSampleReport } from "@/components/HeroAndSampleReport";
import { Footer } from "@/components/Footer";

export default function SampleReportPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7F4] text-[#18181B]">
      <Navbar />
      <main className="flex-1">
        <HeroAndSampleReport />
        <section className="border-b border-[#E4E4E7] bg-[#FDFCFB] py-12">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div>
              <h2 className="font-heading text-xl font-bold text-[#18181B]">
                Ready to check your own website?
              </h2>
              <p className="mt-1 text-sm text-[#52525B]">
                Sign in with Google or Gmail to run 2 free full website audits.
              </p>
            </div>
            <Link
              href="/pricing"
              className="rounded-lg bg-[#15803D] px-5 py-2.5 text-sm font-semibold text-[#FDFCFB] hover:bg-[#166534]"
            >
              View Transparent Pricing
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
