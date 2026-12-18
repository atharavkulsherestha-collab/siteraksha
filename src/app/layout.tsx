import type { Metadata } from "next";
import { Geist, JetBrains_Mono, Newsreader } from "next/font/google";
import { CookieConsentBanner } from "@/components/CookieConsentBanner";
import "./globals.css";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["300", "400"],
  style: ["normal", "italic"],
});

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "SiteRaksha | Automated Website Health & Malware Watchdog",
  description:
    "Automated weekly AI website audits, 404 checkout checks, and plain-English PDF reports for Indian business owners.",
  openGraph: {
    title: "SiteRaksha | Automated Website Health & Malware Watchdog",
    description:
      "Automated weekly AI website audits, 404 checkout checks, and plain-English PDF reports for Indian business owners.",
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

const themeInitScript = `(function(){try{var t=localStorage.getItem('siteraksha_theme');if(t==='dark'){document.documentElement.classList.add('dark');}}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${newsreader.variable} ${geist.variable} ${jetbrainsMono.variable} h-full scroll-smooth antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="relative min-h-full flex flex-col bg-page text-primary font-sans selection:bg-[#1B48E8]/15 selection:text-primary">
        <div className="relative z-10 flex min-h-full flex-1 flex-col">{children}</div>
        <CookieConsentBanner />
      </body>
    </html>
  );
}
