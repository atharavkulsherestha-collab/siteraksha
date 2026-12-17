import type { Metadata } from "next";
import { JetBrains_Mono, Outfit, Plus_Jakarta_Sans } from "next/font/google";
import { CookieConsentBanner } from "@/components/CookieConsentBanner";
import { CinematicBackdrop } from "@/components/CinematicBackdrop";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "SiteRaksha | Automated Website Health & Malware Watchdog",
  description:
    "Automated weekly AI website audits and simple PDF health reports for Indian business owners. Catch website hacks, 404 errors, and speed drops early.",
  openGraph: {
    title: "SiteRaksha | Automated Website Health & Malware Watchdog",
    description:
      "Automated weekly AI website audits and simple PDF health reports for Indian business owners. Catch website hacks, 404 errors, and speed drops early.",
    type: "website",
    siteName: "SiteRaksha",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "SiteRaksha | Automated Website Health & Malware Watchdog",
    description:
      "Automated weekly AI website audits and simple PDF health reports for Indian business owners.",
  },
  verification: {
    google: "SvLjnXQEoESgyrK5GwomlQ2cFoG7XNLtjd6d6S7n-zs",
  },
};

const themeInitScript = `(function(){try{var t=localStorage.getItem('siteraksha_theme');if(t!=='light'){document.documentElement.classList.add('dark');}}catch(e){document.documentElement.classList.add('dark');}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${outfit.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} h-full scroll-smooth antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="relative min-h-full flex flex-col bg-page text-primary font-sans selection:bg-[#059669]/25 selection:text-primary">
        <CinematicBackdrop />
        <div className="relative z-10 flex min-h-full flex-1 flex-col">{children}</div>
        <CookieConsentBanner />
      </body>
    </html>
  );
}
