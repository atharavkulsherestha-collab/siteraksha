import { Navbar } from "@/components/Navbar";
import { PricingSection } from "@/components/PricingSection";
import { Footer } from "@/components/Footer";

const comparisonRows = [
  {
    feature: "Full Website Audits",
    free: "2 total (limit 2 per domain)",
    shield: "Weekly + On-Demand",
    bugfix: "2 Direct Bug Fixes",
  },
  {
    feature: "On-Screen Diagnostic Report",
    free: "Included",
    shield: "Included",
    bugfix: "Included",
  },
  {
    feature: "Downloadable PDF Report",
    free: "Not Included",
    shield: "Included (with Screenshots)",
    bugfix: "Fix Summary",
  },
  {
    feature: "Exact Error URLs & Screenshots",
    free: "On-Screen Links Only",
    shield: "Embedded in PDF & Email",
    bugfix: "Resolved by Engineer",
  },
  {
    feature: "Automated Weekly Monday Scans",
    free: "Not Included",
    shield: "Every Monday 9:00 AM IST",
    bugfix: "Add-on Service",
  },
  {
    feature: "Price (INR)",
    free: "₹0",
    shield: "₹149 for 2 months, then ₹299/mo",
    bugfix: "₹499 (Coming Soon)",
  },
];

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-page text-primary">
      <Navbar />
      <main className="flex-1">
        <PricingSection />

        <section className="border-b border-hairline bg-page py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-heading text-2xl font-bold tracking-tight text-primary">
              Plan Comparison
            </h2>
            <p className="mt-2 text-sm text-secondary">
              Clear feature comparison across Free Trial, Weekly Shield, and the upcoming Bug Fix
              Pack.
            </p>

            <div className="surface-card mt-6 overflow-x-auto rounded-2xl">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-hairline bg-subtle font-mono text-[11px] font-semibold uppercase tracking-wider text-secondary">
                  <tr>
                    <th className="px-5 py-3.5">Feature</th>
                    <th className="px-5 py-3.5">Free Trial</th>
                    <th className="px-5 py-3.5 text-[#059669]">Weekly Shield</th>
                    <th className="px-5 py-3.5">Bug Fix Pack</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7] dark:divide-white/[0.08]">
                  {comparisonRows.map((row) => (
                    <tr key={row.feature}>
                      <td className="px-5 py-3.5 font-medium text-primary">{row.feature}</td>
                      <td className="px-5 py-3.5 text-secondary">{row.free}</td>
                      <td className="px-5 py-3.5 font-semibold text-primary">{row.shield}</td>
                      <td className="px-5 py-3.5 text-secondary">{row.bugfix}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
