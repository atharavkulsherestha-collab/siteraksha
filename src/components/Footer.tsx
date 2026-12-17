import Link from "next/link";
import { SiteRakshaLogo } from "./Navbar";

const footerLinks = [
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "Bug Reports", href: "/bug-reports" },
  { label: "Pricing", href: "/pricing" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Refund Policy", href: "/refund-policy" },
];

export function Footer() {
  return (
    <footer id="legal" className="relative overflow-hidden border-t border-hairline bg-surface py-12">
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-md space-y-2.5">
            <Link href="/" prefetch={true} className="inline-block">
              <SiteRakshaLogo />
            </Link>
            <p className="text-sm leading-relaxed text-secondary">
              Automated weekly AI website audits, broken link checks, and malware alerts built for
              Indian business owners.
            </p>
            <div className="pt-1 text-xs leading-relaxed text-secondary">
              <p>
                <strong className="text-primary">SiteRaksha</strong> | Founder: Atharav Kulshrestha
              </p>
              <p>93A, Vivek Vihar, Kalwari Road, Agra, Uttar Pradesh 283105, India</p>
              <p className="font-mono text-[11px]">
                Support Email: creatorbridge17@gmail.com
              </p>
            </div>
          </div>

          <nav aria-label="Footer legal and company links">
            <ul className="grid grid-cols-2 gap-x-10 gap-y-3 sm:grid-cols-3">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    prefetch={true}
                    className="text-sm font-medium text-secondary transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-hairline pt-6 text-xs text-secondary sm:flex-row sm:items-center">
          <p>&copy; 2026 SiteRaksha. All rights reserved.</p>
          <p>Jurisdiction: Courts of Agra, Uttar Pradesh, India.</p>
        </div>
      </div>

      {/* Animated Topographic Wireframe Mountain Terrain */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 overflow-hidden opacity-45 dark:opacity-55"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="wireframe-wave h-full w-full"
          fill="none"
        >
          <defs>
            <linearGradient id="topoEmerald" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.05" />
              <stop offset="50%" stopColor="#10B981" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <path
            d="M0 130 L160 85 L310 112 L480 48 L670 98 L850 38 L1040 88 L1220 55 L1440 115"
            stroke="url(#topoEmerald)"
            strokeWidth="1.2"
          />
          <path
            d="M0 142 L180 105 L340 124 L520 68 L710 114 L890 58 L1080 104 L1260 76 L1440 130"
            stroke="url(#topoEmerald)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <path
            d="M0 154 L220 125 L410 138 L600 92 L780 130 L960 82 L1150 122 L1340 96 L1440 145"
            stroke="url(#topoEmerald)"
            strokeWidth="0.9"
          />
        </svg>
      </div>
    </footer>
  );
}
