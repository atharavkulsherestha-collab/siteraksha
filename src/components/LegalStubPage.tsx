import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

interface PlaceholderPageProps {
  title: string;
  subtitle: string;
  description: string;
}

export function LegalStubPage({ title, subtitle, description }: PlaceholderPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7F4] text-[#18181B]">
      <Navbar />
      <main className="flex-1 py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-[#E4E4E7] bg-[#FDFCFB] p-8 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">
              {subtitle}
            </p>
            <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#18181B]">
              {title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#52525B]">{description}</p>
            <div className="mt-8 border-t border-[#E4E4E7] pt-6">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-lg bg-[#15803D] px-4 py-2.5 text-sm font-semibold text-[#FDFCFB] transition-colors hover:bg-[#166534]"
              >
                Back to SiteRaksha Home
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
