import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ContactFormClient } from "@/components/ContactFormClient";

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7F4] text-[#18181B]">
      <Navbar />
      <main className="flex-1 py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {/* Contact Info & Grievance Officer */}
            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">
                  Contact &amp; Support
                </p>
                <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#18181B]">
                  Get in Touch with SiteRaksha
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                  Questions about your website audit, Weekly Shield plan, or data privacy? Reach out
                  directly using the details below or submit the inquiry form.
                </p>
              </div>

              <div className="rounded-xl border border-[#E4E4E7] bg-[#FDFCFB] p-6 space-y-3 text-sm text-[#52525B]">
                <h2 className="font-heading text-base font-bold text-[#18181B]">
                  Registered Business Address
                </h2>
                <p>
                  <strong className="text-[#18181B]">SiteRaksha</strong>
                </p>
                <p>93A, Vivek Vihar, Kalwari Road, Agra, Uttar Pradesh 283105, India</p>
                <p>
                  <strong className="text-[#18181B]">Support Email:</strong>{" "}
                  creatorbridge17@gmail.com
                </p>
              </div>

              <div className="rounded-xl border border-[#E4E4E7] bg-[#FDFCFB] p-6 space-y-2 text-sm text-[#52525B]">
                <h2 className="font-heading text-base font-bold text-[#18181B]">
                  Grievance Officer (IT Rules &amp; DPDP Act, 2023)
                </h2>
                <p>
                  <strong className="text-[#18181B]">Name:</strong> Atharav Kulshrestha (Founder)
                </p>
                <p>
                  <strong className="text-[#18181B]">Email:</strong> creatorbridge17@gmail.com
                </p>
                <p className="text-xs text-[#71717A]">
                  Complaint Acknowledgment SLA: Within 48 hours. Resolution SLA: Within 30 days.
                </p>
              </div>
            </div>

            {/* Contact Form */}
            <div className="rounded-xl border border-[#E4E4E7] bg-[#FDFCFB] p-6 sm:p-8">
              <h2 className="font-heading text-xl font-bold text-[#18181B]">Send an Inquiry</h2>
              <p className="mt-1 text-xs text-[#52525B]">
                We respond to all customer support messages within 1 business day.
              </p>
              <ContactFormClient />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
