import type { MetadataRoute } from "next";

const ROUTES = [
  "",
  "/how-it-works",
  "/sample-report",
  "/bug-reports",
  "/pricing",
  "/about",
  "/contact",
  "/privacy-policy",
  "/terms",
  "/refund-policy",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://siteraksha.onrender.com"
  ).replace(/\/$/, "");
  const now = new Date();

  return ROUTES.map((route) => ({
    url: `${baseUrl}${route || "/"}`,
    lastModified: now,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route === "/pricing" || route === "/sample-report" ? 0.9 : 0.7,
  }));
}
