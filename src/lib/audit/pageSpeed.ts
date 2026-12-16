import type { PageSpeedScores } from "@/types/audit";

async function fetchSingleStrategy(
  targetUrl: string,
  strategy: "mobile" | "desktop"
): Promise<PageSpeedScores> {
  const apiKey = process.env.PAGESPEED_API_KEY?.trim();
  const params = new URLSearchParams({
    url: targetUrl,
    strategy,
  });
  params.append("category", "performance");
  params.append("category", "seo");
  params.append("category", "accessibility");
  if (apiKey) {
    params.set("key", apiKey);
  }

  const endpoint = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params.toString()}`;

  try {
    const res = await fetch(endpoint, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) {
      return {
        performance: null,
        seo: null,
        accessibility: null,
        lcpDisplay: null,
        error: `PageSpeed API returned HTTP ${res.status}`,
      };
    }

    const data = await res.json();
    const categories = data?.lighthouseResult?.categories;
    const lcpAudit = data?.lighthouseResult?.audits?.["largest-contentful-paint"];

    const toScore = (val: unknown): number | null =>
      typeof val === "number" ? Math.round(val * 100) : null;

    return {
      performance: toScore(categories?.performance?.score),
      seo: toScore(categories?.seo?.score),
      accessibility: toScore(categories?.accessibility?.score),
      lcpDisplay: typeof lcpAudit?.displayValue === "string" ? lcpAudit.displayValue : null,
    };
  } catch (err) {
    return {
      performance: null,
      seo: null,
      accessibility: null,
      lcpDisplay: null,
      error: err instanceof Error ? err.message : "PageSpeed request timed out",
    };
  }
}

export async function fetchPageSpeedInsights(targetUrl: string): Promise<{
  mobile: PageSpeedScores;
  desktop: PageSpeedScores;
}> {
  const [mobile, desktop] = await Promise.all([
    fetchSingleStrategy(targetUrl, "mobile"),
    fetchSingleStrategy(targetUrl, "desktop"),
  ]);
  return { mobile, desktop };
}
