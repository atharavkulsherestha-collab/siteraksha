import { Navbar } from "@/components/Navbar";
import { FlowmeadHero } from "@/components/grass/FlowmeadHero";
import { ProtectionModules } from "@/components/grass/ProtectionModules";
import { PricingSection } from "@/components/PricingSection";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-page text-primary">
      <Navbar />
      <main className="flex-1">
        <FlowmeadHero />
        <ProtectionModules />
        <PricingSection />
      </main>
      <Footer />
    </div>
  );
}
