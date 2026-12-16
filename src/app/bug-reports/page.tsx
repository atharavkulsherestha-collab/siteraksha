import { Navbar } from "@/components/Navbar";
import { BugReportPortal } from "@/components/BugReportPortal";
import { Footer } from "@/components/Footer";

export default function BugReportsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-page text-primary">
      <Navbar />
      <main className="flex-1">
        <BugReportPortal />
      </main>
      <Footer />
    </div>
  );
}
