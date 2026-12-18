/* eslint-disable @next/next/no-img-element */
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
    <footer id="legal" className="border-t border-hairline bg-surface py-12 text-primary">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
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
            <div className="pt-2">
              <span style={{ display: "inline-block", textAlign: "center", fontFamily: "system-ui, sans-serif", lineHeight: 1 }}>
                <a href="https://tools.launchllama.co/products/siteraksha" target="_blank" rel="noopener noreferrer" style={{ display: "block", lineHeight: 0 }}>
                  <img src="https://tools.launchllama.co/featured-badge.png?v=2" alt="Launch Llama Tools" width={200} height={52} style={{ display: "block", border: 0 }} />
                </a>
                <a href="https://mcpshelf.co/?utm_source=badge&utm_medium=referral" target="_blank" rel="noopener noreferrer" style={{ display: "block", marginTop: "-2px", paddingTop: 0, fontSize: "7px", fontWeight: 600, color: "#888", textDecoration: "none", lineHeight: 1, letterSpacing: "0.02em" }}>
                  Launch MCP
                </a>
              </span>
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
    </footer>
  );
}
