import { SpotlightCard } from "@/components/SpotlightCard";

const steps = [
  {
    number: "01",
    title: "Enter your website URL for an instant AI scan.",
    description:
      "Paste your domain name and SiteRaksha checks your pages for speed drops, broken 404 links, and hidden malware patterns in under a minute.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 22 22" fill="none" aria-hidden="true">
        <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="1.7" />
        <path d="M15 15L19.5 19.5" stroke="#059669" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    number: "02",
    title: "Download a plain-English PDF bug and security report.",
    description:
      "No confusing developer jargon. Share a clean PDF checklist directly with your web agency or freelancer so they fix what actually matters.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 22 22" fill="none" aria-hidden="true">
        <path
          d="M5.5 2.75H13L17.5 7.25V19.25H5.5V2.75Z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path d="M12.5 2.75V7.5H17.5" stroke="currentColor" strokeWidth="1.7" />
        <path d="M8.5 12H14.5M8.5 15.25H12.5" stroke="#059669" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    number: "03",
    title: "Stay protected with automatic weekly Monday scans and email alerts.",
    description:
      "Every Monday morning, SiteRaksha re-audits your website automatically and emails you immediately if a hack, downtime, or broken page appears.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 22 22" fill="none" aria-hidden="true">
        <path
          d="M11 2.75L4 5.75V10.8C4 15.45 7 19.65 11 20.75C15 19.65 18 15.45 18 10.8V5.75L11 2.75Z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M8.25 11.4L10.15 13.3L14.2 9.2"
          stroke="#059669"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-b border-hairline bg-page py-16 sm:py-22">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#059669]">
            How It Works
          </p>
          <h2 className="mt-1.5 font-heading text-2xl font-bold tracking-[-0.02em] text-primary sm:text-3xl">
            Website Health Monitoring in Three Simple Steps
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {steps.map((step) => (
            <SpotlightCard key={step.number} className="rounded-2xl p-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-8 items-center rounded-md border border-hairline bg-subtle px-2.5 font-mono text-xs font-semibold text-primary">
                    {step.number}
                  </span>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-hairline bg-subtle text-primary">
                    {step.icon}
                  </div>
                </div>
                <h3 className="mt-5 font-heading text-lg font-semibold leading-snug text-primary">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-secondary">
                  {step.description}
                </p>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}
