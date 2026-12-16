import { Navbar } from "@/components/Navbar";
import { HeroAndSampleReport } from "@/components/HeroAndSampleReport";
import { ComparisonShowcase } from "@/components/ComparisonShowcase";
import { HowItWorks } from "@/components/HowItWorks";
import { PricingSection } from "@/components/PricingSection";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-page text-primary">
      <Navbar />
      <main className="flex-1">
        <HeroAndSampleReport />
        <ComparisonShowcase />
        <HowItWorks />
        <PricingSection />
      </main>
      <Footer />
    </div>
  );
}
