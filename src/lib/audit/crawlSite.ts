import { chromium } from "playwright";
import type {
  AuditScreenshots,
  BrokenImageFinding,
  BrokenLinkItem,
  ContentQualityFinding,
  DeadNavLinksFinding,
  EmptyPageFinding,
  GranularUxFindings,
  LeakedErrorFinding,
  SpamMatchItem,
} from "@/types/audit";

const SPAM_KEYWORDS = [
  "casino",
  "kasyno",
  "казино",
  "vavada",
  "1xbet",
  "betting",
  "slots",
  "gambling",
];

const SUSPICIOUS_GAMBLING_PATTERNS = [
  "slot-gacor",
  "judi-online",
  "bandar-togel",
  "sbobet",
  "bet365",
  "1xbet",
  "vavada",
  "poker88",
  "rummy-apk",
  "aviator-game",
  "teen-patti-real-cash",
  "kasyno",
  "казино",
];

const PRIORITY_PATH_PATTERNS = [
  "/category/",
  "/blog",
  "/blogs",
  "/plans",
  "/products",
  "/contact",
  "/about",
];

const LEAKED_ERROR_PHRASES = [
  "Error: No feed found",
  "only visible to WordPress admins",
  "Fatal error",
  "Uncaught",
];

const BLOCKED_RESOURCE_TYPES = new Set(["media", "font"]);

function matchKeywordInText(text: string, keywords: string[]): string | null {
  for (const keyword of keywords) {
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, "iu");
    if (regex.test(text)) return keyword;
  }
  return null;
}

/**
 * Flags outbound <a> links pointing to external gambling domains or containing suspicious gambling slugs.
 */
function findSpamInLinks(html: string, pageUrl: string, targetHost: string): SpamMatchItem[] {
  const matches: SpamMatchItem[] = [];
  const anchorRegex = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m: RegExpExecArray | null;

  while ((m = anchorRegex.exec(html)) !== null) {
    const href = m[1].trim();
    const anchorText = m[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const lowerHref = href.toLowerCase();
    const lowerAnchor = anchorText.toLowerCase();

    // Check explicit suspicious gambling slug/domain patterns anywhere in href or anchor
    const slugHit = SUSPICIOUS_GAMBLING_PATTERNS.find(
      (pat) => lowerHref.includes(pat) || lowerAnchor.includes(pat)
    );
    if (slugHit) {
      matches.push({
        keyword: slugHit,
        location: pageUrl,
        snippet: `Suspicious link (${href.slice(0, 80)}): ${anchorText.slice(0, 60)}`,
      });
      continue;
    }

    // Check outbound external links for gambling keywords
    if (/^https?:\/\//i.test(href)) {
      try {
        const linkHost = new URL(href).hostname.replace(/^www\./, "");
        if (linkHost && linkHost !== targetHost) {
          const kw = matchKeywordInText(`${href} ${anchorText}`, SPAM_KEYWORDS);
          if (kw) {
            matches.push({
              keyword: kw,
              location: pageUrl,
              snippet: `Outbound link to ${linkHost}: ${anchorText.slice(0, 60)}`,
            });
          }
        }
      } catch {
        // Ignore malformed href
      }
    }
  }
  return matches;
}

/**
 * Flags hidden/cloaked DOM nodes (display:none, visibility:hidden, font-size:0, left:-9999px) containing gambling keywords.
 */
function findCloakedSpamInDom(html: string, pageUrl: string): SpamMatchItem[] {
  const matches: SpamMatchItem[] = [];
  const hiddenBlockRegex =
    /<([a-z0-9]+)\b[^>]*style=["'][^"']*(?:display\s*:\s*none|visibility\s*:\s*hidden|font-size\s*:\s*0(?:px|em|rem)?|left\s*:\s*-\d{3,}px)[^"']*["'][^>]*>([\s\S]*?)<\/\1>/gi;
  let m: RegExpExecArray | null;

  while ((m = hiddenBlockRegex.exec(html)) !== null) {
    const innerText = m[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (!innerText) continue;
    const kw = matchKeywordInText(innerText, [...SPAM_KEYWORDS, ...SUSPICIOUS_GAMBLING_PATTERNS]);
    if (kw) {
      matches.push({
        keyword: kw,
        location: pageUrl,
        snippet: `Hidden/cloaked element: ${innerText.slice(0, 90)}`,
      });
    }
  }
  return matches;
}

/**
 * Flags injected gambling/pharma URLs inside /sitemap.xml <loc> entries.
 */
function findSpamInSitemap(xml: string, sitemapUrl: string): SpamMatchItem[] {
  const matches: SpamMatchItem[] = [];
  const locRegex = /<loc>([\s\S]*?)<\/loc>/gi;
  const sitemapKeywords = [...SPAM_KEYWORDS, ...SUSPICIOUS_GAMBLING_PATTERNS, "viagra", "cialis"];
  let m: RegExpExecArray | null;

  while ((m = locRegex.exec(xml)) !== null) {
    const urlStr = m[1].trim();
    const lower = urlStr.toLowerCase();
    const hit = sitemapKeywords.find((kw) => lower.includes(kw));
    if (hit) {
      matches.push({
        keyword: hit,
        location: sitemapUrl,
        snippet: `Injected sitemap URL: ${urlStr.slice(0, 110)}`,
      });
    }
  }
  return matches;
}

function stripTags(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractMainBodyTextFromHtml(html: string): string {
  const withoutChrome = html
    .replace(/<header[\s\S]*?<\/header>/gi, " ")
    .replace(/<footer[\s\S]*?<\/footer>/gi, " ")
    .replace(/<nav[\s\S]*?<\/nav>/gi, " ");
  return stripTags(withoutChrome);
}

function detectLeakedErrorsAndShortcodes(visibleText: string): string[] {
  const found: string[] = [];
  for (const phrase of LEAKED_ERROR_PHRASES) {
    if (visibleText.toLowerCase().includes(phrase.toLowerCase())) {
      found.push(phrase);
    }
  }
  const shortcodeMatch = /\[([a-zA-Z][a-zA-Z0-9_-]{2,}(?:\s+[^\]]{1,60})?)\]/.exec(visibleText);
  if (shortcodeMatch) {
    found.push(`Raw shortcode [${shortcodeMatch[1].slice(0, 30)}]`);
  }
  return found;
}

function detectOutdatedYears(visibleText: string): string[] {
  const years = new Set<string>();
  const copyrightRegex = /(?:©|copyright|\(c\)|offer|valid|updated)[^.\n]{0,30}\b(2021|2022|2023|2024)\b/gi;
  let m: RegExpExecArray | null;
  while ((m = copyrightRegex.exec(visibleText)) !== null) {
    years.add(m[1]);
  }
  return Array.from(years);
}

function detectDuplicateBlocksFromHtml(html: string): string[] {
  const blockRegex = /<(?:h1|h2|h3|p)[^>]*>([\s\S]*?)<\/(?:h1|h2|h3|p)>/gi;
  const duplicates: string[] = [];
  let prev = "";
  let m: RegExpExecArray | null;
  while ((m = blockRegex.exec(html)) !== null) {
    const clean = stripTags(m[1]);
    if (clean.length >= 20 && clean === prev && !duplicates.includes(clean.slice(0, 60))) {
      duplicates.push(clean.slice(0, 60));
    }
    if (clean.length > 0) prev = clean;
  }
  return duplicates;
}

function extractLocUrls(xmlText: string, targetHost: string): string[] {
  const urls: string[] = [];
  const locRegex = /<loc>\s*([^<\s]+)\s*<\/loc>/gi;
  let m: RegExpExecArray | null;
  while ((m = locRegex.exec(xmlText)) !== null) {
    try {
      const u = new URL(m[1].trim());
      if (u.hostname.replace(/^www\./, "") === targetHost) {
        u.hash = "";
        urls.push(u.toString());
      }
    } catch {
      // Ignore malformed loc
    }
    if (urls.length >= 40) break;
  }
  return urls;
}

async function fetchPageWithTimeout(
  url: string,
  timeoutMs = 5000
): Promise<{ status: number | "error"; html: string; title: string }> {
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; SiteRakshaAuditBot/2.0; +https://siteraksha.in)",
      },
    });
    const html = await res.text().catch(() => "");
    const limited = html.slice(0, 200000);
    const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(limited);
    const title = titleMatch ? titleMatch[1].replace(/\s+/g, " ").trim() : "";
    return { status: res.status, html: limited, title };
  } catch {
    return { status: "error", html: "", title: "" };
  }
}

async function fetchTextIfReachable(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(3000),
      headers: { "User-Agent": "SiteRakshaAuditBot/2.0" },
    });
    if (!res.ok) return null;
    const text = await res.text();
    return text.slice(0, 200000);
  } catch {
    return null;
  }
}

function scorePriorityUrl(url: string): number {
  const lower = url.toLowerCase();
  for (let i = 0; i < PRIORITY_PATH_PATTERNS.length; i++) {
    if (lower.includes(PRIORITY_PATH_PATTERNS[i])) {
      return 100 - i * 10;
    }
  }
  return 10;
}

export interface CrawlResult {
  httpStatus: number;
  loadTimeMs: number;
  mobileOverflow: boolean;
  mobileScrollWidth: number;
  mobileClientWidth: number;
  desktopOverflow: boolean;
  consoleErrors: string[];
  checkedLinksCount: number;
  brokenLinks: BrokenLinkItem[];
  spamMatches: SpamMatchItem[];
  granularFindings: GranularUxFindings;
  screenshots: AuditScreenshots;
}

async function navigateWithFallback(
  page: import("playwright").Page,
  url: string
): Promise<{ response: import("playwright").Response | null; timedOut: boolean }> {
  try {
    const response = await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: 12000,
    });
    return { response, timedOut: false };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    const retryResponse = await page
      .goto(url, { waitUntil: "commit", timeout: 6000 })
      .catch(() => null);
    return {
      response: retryResponse,
      timedOut: msg.toLowerCase().includes("timeout"),
    };
  }
}

async function fetchSiteFallback(normalizedUrl: string): Promise<CrawlResult> {
  const targetUrlObj = new URL(normalizedUrl);
  const targetOrigin = targetUrlObj.origin;
  const targetHost = targetUrlObj.hostname.replace(/^www\./, "");

  const startTime = Date.now();
  const homePage = await fetchPageWithTimeout(normalizedUrl, 10000);
  const loadTimeMs = Date.now() - startTime;
  const httpStatus = homePage.status === "error" ? 0 : homePage.status;

  const html = homePage.html || "";
  const visibleText = stripTags(html);
  const brokenImages: BrokenImageFinding[] = [];
  const emptyPages: EmptyPageFinding[] = [];
  const deadNavLinks: DeadNavLinksFinding[] = [];
  const leakedErrors: LeakedErrorFinding[] = [];
  const contentQuality: ContentQualityFinding[] = [];
  const spamMatches: SpamMatchItem[] = [];

  if (httpStatus === 200) {
    const mainText = extractMainBodyTextFromHtml(html);
    if (mainText.length < 120) {
      emptyPages.push({ url: normalizedUrl, textLength: mainText.length });
    }
  }

  const leaked = detectLeakedErrorsAndShortcodes(visibleText);
  if (leaked.length > 0) leakedErrors.push({ pageUrl: normalizedUrl, matches: leaked });

  const duplicates = detectDuplicateBlocksFromHtml(html);
  const outdated = detectOutdatedYears(visibleText);
  if (duplicates.length > 0 || outdated.length > 0) {
    contentQuality.push({ pageUrl: normalizedUrl, duplicateBlocks: duplicates, outdatedYears: outdated });
  }

  spamMatches.push(
    ...findSpamInLinks(html, normalizedUrl, targetHost),
    ...findCloakedSpamInDom(html, normalizedUrl)
  );

  const sitemapXml = await fetchTextIfReachable(`${targetOrigin}/sitemap.xml`);
  if (sitemapXml) {
    spamMatches.push(...findSpamInSitemap(sitemapXml, `${targetOrigin}/sitemap.xml`));
  }

  // Extract up to 10 internal links and check them in parallel (6s timeout)
  const linkSet = new Set<string>();
  const hrefRegex = /href=["']([^"']+)["']/gi;
  let m: RegExpExecArray | null;
  while ((m = hrefRegex.exec(html)) !== null && linkSet.size < 10) {
    const href = m[1].trim();
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) continue;
    try {
      const resolved = new URL(href, normalizedUrl);
      if (resolved.hostname.replace(/^www\./, "") === targetHost && resolved.toString() !== normalizedUrl) {
        resolved.hash = "";
        linkSet.add(resolved.toString());
      }
    } catch {
      // ignore invalid URL
    }
  }

  const candidateLinks = Array.from(linkSet).slice(0, 10);
  const brokenLinks: BrokenLinkItem[] = [];
  await Promise.allSettled(
    candidateLinks.map(async (linkUrl) => {
      try {
        let res = await fetch(linkUrl, {
          method: "HEAD",
          redirect: "follow",
          signal: AbortSignal.timeout(6000),
        });
        if (res.status === 405 || res.status === 403) {
          res = await fetch(linkUrl, {
            method: "GET",
            redirect: "follow",
            signal: AbortSignal.timeout(6000),
          });
        }
        if (res.status >= 400) {
          brokenLinks.push({ url: linkUrl, status: res.status, source: "html-fallback" });
        }
      } catch {
        brokenLinks.push({ url: linkUrl, status: "error", source: "html-fallback" });
      }
    })
  );

  return {
    httpStatus,
    loadTimeMs,
    mobileOverflow: false,
    mobileScrollWidth: 390,
    mobileClientWidth: 390,
    desktopOverflow: false,
    consoleErrors: [],
    checkedLinksCount: candidateLinks.length,
    brokenLinks,
    spamMatches,
    granularFindings: {
      brokenImages,
      emptyPages,
      deadNavLinks,
      leakedErrors,
      contentQuality,
      overlappingFixedElements: 0,
    },
    screenshots: {},
  };
}

export async function crawlSiteWithPlaywright(normalizedUrl: string): Promise<CrawlResult> {
  let browser: import("playwright").Browser | null = null;
  try {
    browser = await chromium.launch({
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
        "--single-process",
        "--no-zygote",
      ],
    });
  } catch {
    return fetchSiteFallback(normalizedUrl);
  }
  const consoleErrors: string[] = [];
  const spamMatches: SpamMatchItem[] = [];

  const brokenImages: BrokenImageFinding[] = [];
  const emptyPages: EmptyPageFinding[] = [];
  const deadNavLinks: DeadNavLinksFinding[] = [];
  const leakedErrors: LeakedErrorFinding[] = [];
  const contentQuality: ContentQualityFinding[] = [];

  try {
    const targetUrlObj = new URL(normalizedUrl);
    const targetOrigin = targetUrlObj.origin;
    const targetHost = targetUrlObj.hostname.replace(/^www\./, "");

    const runMobileCrawl = async () => {
      const mobileContext = await browser.newContext({
        viewport: { width: 390, height: 844 },
        userAgent:
          "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
      });
      try {
        await mobileContext.route("**/*", (route) => {
          if (BLOCKED_RESOURCE_TYPES.has(route.request().resourceType())) {
            return route.abort();
          }
          return route.continue();
        });

        const mobilePage = await mobileContext.newPage();
      mobilePage.on("console", (msg) => {
        if (msg.type() === "error" && consoleErrors.length < 10) {
          consoleErrors.push(msg.text().slice(0, 180));
        }
      });
      mobilePage.on("pageerror", (err) => {
        if (consoleErrors.length < 10) {
          consoleErrors.push(err.message.slice(0, 180));
        }
      });

      const startTime = Date.now();
      const { response, timedOut } = await navigateWithFallback(mobilePage, normalizedUrl);
      const loadTimeMs = Date.now() - startTime;
      const httpStatus = response?.status() ?? 0;

      if (timedOut) {
        consoleErrors.push(
          "HIGH: Homepage took over 18 seconds to load (timed out waiting for full DOM)."
        );
      }

      const mobileMetrics = await mobilePage.evaluate(() => {
        const scrollWidth = document.documentElement.scrollWidth;
        const clientWidth = window.innerWidth || document.documentElement.clientWidth;
        const bodyText = document.body?.innerText ?? "";
        const htmlSnippet = document.documentElement?.outerHTML?.slice(0, 180000) ?? "";
        const title = document.title ?? "";

        const anchors = Array.from(document.querySelectorAll("a")).map((a) => ({
          href: a.getAttribute("href"),
        }));

        // 1. Broken & Placeholder Images on Homepage
        const imgs = Array.from(document.querySelectorAll("img"));
        let brokenImgCount = 0;
        let placeholderImgCount = 0;
        for (const img of imgs) {
          const src = (img.getAttribute("src") || img.getAttribute("data-src") || "").toLowerCase();
          if (src.includes("placeholder.png") || src.includes("placeholder.")) {
            placeholderImgCount += 1;
          } else if (img.complete && img.naturalWidth === 0) {
            brokenImgCount += 1;
          }
        }

        // 3. Dead Navigation Links (href="#" or empty)
        let deadLinkCount = 0;
        for (const a of anchors) {
          const h = a.href?.trim() ?? "";
          if (h === "#" || h === "") {
            deadLinkCount += 1;
          }
        }

        // 5. Duplicate consecutive headings/paragraphs
        const blocks = Array.from(document.querySelectorAll("h1, h2, h3, p"));
        const duplicateBlocks: string[] = [];
        let prevBlock = "";
        for (const el of blocks) {
          const txt = (el.textContent ?? "").replace(/\s+/g, " ").trim();
          if (txt.length >= 20 && txt === prevBlock && !duplicateBlocks.includes(txt.slice(0, 60))) {
            duplicateBlocks.push(txt.slice(0, 60));
          }
          if (txt.length > 0) prevBlock = txt;
        }

        // 6. Overlapping fixed floating elements over inputs/buttons
        const fixedEls = Array.from(document.querySelectorAll("*")).filter((el) => {
          const st = window.getComputedStyle(el);
          return st.position === "fixed" && st.display !== "none" && st.visibility !== "hidden";
        });
        const interactiveEls = Array.from(
          document.querySelectorAll("input, button, a[href]")
        ).slice(0, 40);
        let overlappingFixedCount = 0;
        for (const fEl of fixedEls) {
          const fr = fEl.getBoundingClientRect();
          if (fr.width === 0 || fr.height === 0) continue;
          for (const iEl of interactiveEls) {
            if (fEl.contains(iEl) || iEl.contains(fEl)) continue;
            const ir = iEl.getBoundingClientRect();
            if (ir.width === 0 || ir.height === 0) continue;
            const overlaps =
              fr.left < ir.right &&
              fr.right > ir.left &&
              fr.top < ir.bottom &&
              fr.bottom > ir.top;
            if (overlaps) {
              overlappingFixedCount += 1;
              break;
            }
          }
        }

        return {
          scrollWidth,
          clientWidth,
          bodyText,
          htmlSnippet,
          title,
          anchors,
          brokenImgCount,
          placeholderImgCount,
          deadLinkCount,
          duplicateBlocks,
          overlappingFixedCount,
        };
      })
      .catch(() => ({
        scrollWidth: 390,
        clientWidth: 390,
        bodyText: "",
        htmlSnippet: "",
        title: "",
        anchors: [] as { href: string | null }[],
        brokenImgCount: 0,
        placeholderImgCount: 0,
        deadLinkCount: 0,
        duplicateBlocks: [] as string[],
        overlappingFixedCount: 0,
      }));

      const mobileScreenshotBuffer = await mobilePage
        .screenshot({
          type: "jpeg",
          quality: 55,
          fullPage: false,
        })
        .catch(() => null);
      const mobileScreenshot = mobileScreenshotBuffer
        ? `data:image/jpeg;base64,${mobileScreenshotBuffer.toString("base64")}`
        : undefined;

      return { httpStatus, loadTimeMs, mobileMetrics, mobileScreenshot };
      } finally {
        await mobileContext.close().catch(() => {});
      }
    };

    const runDesktopCheck = async () => {
      const desktopContext = await browser.newContext({
        viewport: { width: 1280, height: 800 },
        userAgent:
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      });
      try {
        await desktopContext.route("**/*", (route) => {
          if (BLOCKED_RESOURCE_TYPES.has(route.request().resourceType())) {
            return route.abort();
          }
          return route.continue();
        });

        const desktopPage = await desktopContext.newPage();
        await navigateWithFallback(desktopPage, normalizedUrl);
        const overflow = await desktopPage
          .evaluate(
            () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
          )
          .catch(() => false);
        const desktopScreenshotBuffer = await desktopPage
          .screenshot({
            type: "jpeg",
            quality: 55,
            fullPage: false,
          })
          .catch(() => null);
        const desktopScreenshot = desktopScreenshotBuffer
          ? `data:image/jpeg;base64,${desktopScreenshotBuffer.toString("base64")}`
          : undefined;
        return { overflow, desktopScreenshot };
      } finally {
        await desktopContext.close().catch(() => {});
      }
    };

    // Step 1: Run mobile crawl, desktop check, and sitemap discovery in parallel
    const [
      mobileRes,
      desktopRes,
      sitemapXml,
      sitemapIndexXml,
      postSitemapXml,
      categorySitemapXml,
    ] = await Promise.all([
      runMobileCrawl(),
      runDesktopCheck().catch(() => ({ overflow: false, desktopScreenshot: undefined })),
      fetchTextIfReachable(`${targetOrigin}/sitemap.xml`),
      fetchTextIfReachable(`${targetOrigin}/sitemap_index.xml`),
      fetchTextIfReachable(`${targetOrigin}/post-sitemap.xml`),
      fetchTextIfReachable(`${targetOrigin}/category-sitemap.xml`),
    ]);

    const { httpStatus, loadTimeMs, mobileMetrics, mobileScreenshot } = mobileRes;
    const desktopOverflow = desktopRes.overflow;
    const desktopScreenshot = desktopRes.desktopScreenshot;
    const mobileOverflow = mobileMetrics.scrollWidth > mobileMetrics.clientWidth + 2;

    // Record Homepage granular findings
    if (mobileMetrics.brokenImgCount > 0 || mobileMetrics.placeholderImgCount > 0) {
      brokenImages.push({
        pageUrl: normalizedUrl,
        brokenCount: mobileMetrics.brokenImgCount,
        placeholderCount: mobileMetrics.placeholderImgCount,
      });
    }
    if (mobileMetrics.deadLinkCount > 0) {
      deadNavLinks.push({ pageUrl: normalizedUrl, count: mobileMetrics.deadLinkCount });
    }
    const homeLeaked = detectLeakedErrorsAndShortcodes(mobileMetrics.bodyText);
    if (homeLeaked.length > 0) {
      leakedErrors.push({ pageUrl: normalizedUrl, matches: homeLeaked });
    }
    const homeOutdated = detectOutdatedYears(mobileMetrics.bodyText);
    if (mobileMetrics.duplicateBlocks.length > 0 || homeOutdated.length > 0) {
      contentQuality.push({
        pageUrl: normalizedUrl,
        duplicateBlocks: mobileMetrics.duplicateBlocks,
        outdatedYears: homeOutdated,
      });
    }
    if (httpStatus === 200) {
      const homeMainText = extractMainBodyTextFromHtml(mobileMetrics.htmlSnippet);
      if (homeMainText.length < 120) {
        emptyPages.push({ url: normalizedUrl, textLength: homeMainText.length });
      }
    }

    // Scan homepage outbound links & cloaked DOM nodes for spam (never flag plain UI copy)
    spamMatches.push(
      ...findSpamInLinks(mobileMetrics.htmlSnippet, normalizedUrl, targetHost),
      ...findCloakedSpamInDom(mobileMetrics.htmlSnippet, normalizedUrl)
    );

    // Collect candidate internal URLs from homepage nav/footer + sitemaps
    const candidateSet = new Set<string>();
    for (const anchor of mobileMetrics.anchors) {
      const href = anchor.href;
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("javascript:")
      ) {
        continue;
      }
      try {
        const resolved = new URL(href, normalizedUrl);
        const resolvedHost = resolved.hostname.replace(/^www\./, "");
        if (
          (resolved.protocol === "http:" || resolved.protocol === "https:") &&
          resolvedHost === targetHost
        ) {
          resolved.hash = "";
          if (resolved.toString() !== normalizedUrl && resolved.toString() !== `${targetOrigin}/`) {
            candidateSet.add(resolved.toString());
          }
        }
      } catch {
        // Skip malformed href
      }
    }

    // Parse sitemaps
    const nestedSitemapUrls: string[] = [];
    for (const xml of [sitemapXml, sitemapIndexXml, postSitemapXml, categorySitemapXml]) {
      if (!xml) continue;
      spamMatches.push(...findSpamInSitemap(xml, `${targetOrigin}/sitemap.xml`));
      const locs = extractLocUrls(xml, targetHost);
      for (const loc of locs) {
        if (loc.endsWith(".xml")) {
          if (nestedSitemapUrls.length < 4) nestedSitemapUrls.push(loc);
        } else {
          candidateSet.add(loc);
        }
      }
    }

    if (nestedSitemapUrls.length > 0) {
      const childSitemaps = await Promise.all(
        nestedSitemapUrls.map((sUrl) => fetchTextIfReachable(sUrl))
      );
      childSitemaps.forEach((xml, idx) => {
        if (!xml) return;
        spamMatches.push(...findSpamInSitemap(xml, nestedSitemapUrls[idx]));
        for (const loc of extractLocUrls(xml, targetHost)) {
          if (!loc.endsWith(".xml")) candidateSet.add(loc);
        }
      });
    }

    // Probe key standard paths
    for (const path of ["/blog", "/blogs", "/plans", "/products", "/contact", "/about"]) {
      candidateSet.add(`${targetOrigin}${path}`);
    }

    // Pick top 8 priority internal pages to deep-crawl in parallel (strict 5s timeout each)
    const sortedCandidates = Array.from(candidateSet)
      .sort((a, b) => scorePriorityUrl(b) - scorePriorityUrl(a))
      .slice(0, 8);

    const subPageResults = await Promise.allSettled(
      sortedCandidates.map(async (pageUrl) => ({
        url: pageUrl,
        ...(await fetchPageWithTimeout(pageUrl, 5000)),
      }))
    );

    const brokenLinks: BrokenLinkItem[] = [];
    let firstOffendingPage: { url: string; reason: string } | null = null;

    for (const res of subPageResults) {
      if (res.status !== "fulfilled") continue;
      const { url: subUrl, status, html } = res.value;

      const wasLinkedOrInSitemap =
        mobileMetrics.anchors.some((a) => {
          if (!a.href) return false;
          try {
            return new URL(a.href, normalizedUrl).toString() === subUrl;
          } catch {
            return false;
          }
        }) ||
        Boolean(sitemapXml?.includes(subUrl)) ||
        Boolean(postSitemapXml?.includes(subUrl)) ||
        Boolean(categorySitemapXml?.includes(subUrl));

      if (status === 404 || status === 410) {
        if (wasLinkedOrInSitemap) {
          brokenLinks.push({
            url: subUrl,
            status,
            source: "Site navigation / sitemap",
          });
          if (!firstOffendingPage) {
            firstOffendingPage = { url: subUrl, reason: `HTTP ${status} Not Found` };
          }
        }
        continue;
      }

      if (status === 200 && html) {
        const subMainText = extractMainBodyTextFromHtml(html);
        const subVisibleText = stripTags(html);

        // 1. Placeholder images on sub-page
        const placeholderMatches = html.match(/placeholder\.(?:png|jpg|jpeg|webp)/gi) ?? [];
        if (placeholderMatches.length > 0) {
          brokenImages.push({
            pageUrl: subUrl,
            brokenCount: 0,
            placeholderCount: placeholderMatches.length,
          });
        }

        // 2. Empty / Blank Pages (Soft 404s)
        if (subMainText.length < 120) {
          emptyPages.push({ url: subUrl, textLength: subMainText.length });
          if (!firstOffendingPage) {
            firstOffendingPage = { url: subUrl, reason: "Empty / Soft 404 Page" };
          }
        }

        // 3. Dead Navigation Links on sub-page
        const deadMatches = html.match(/<a\b[^>]*\bhref\s*=\s*(?:"(?:#|)"|'(?:#|)')/gi) ?? [];
        if (deadMatches.length > 0) {
          deadNavLinks.push({ pageUrl: subUrl, count: deadMatches.length });
        }

        // 4. Leaked Plugin Errors & Shortcodes
        const subLeaked = detectLeakedErrorsAndShortcodes(subVisibleText);
        if (subLeaked.length > 0) {
          leakedErrors.push({ pageUrl: subUrl, matches: subLeaked });
        }

        // 5. Duplicate Blocks & Outdated Dates
        const subDuplicates = detectDuplicateBlocksFromHtml(html);
        const subOutdated = detectOutdatedYears(subVisibleText);
        if (subDuplicates.length > 0 || subOutdated.length > 0) {
          contentQuality.push({
            pageUrl: subUrl,
            duplicateBlocks: subDuplicates,
            outdatedYears: subOutdated,
          });
        }

        // Context-aware spam scan on sub-page
        const subSpam = [
          ...findSpamInLinks(html, subUrl, targetHost),
          ...findCloakedSpamInDom(html, subUrl),
        ];
        if (subSpam.length > 0) {
          spamMatches.push(...subSpam);
          firstOffendingPage = {
            url: subUrl,
            reason: `SEO Spam detected (${subSpam[0].keyword})`,
          };
        }
      }
    }

    // Deduplicate spam matches by keyword + exact offending URL
    const uniqueSpam: SpamMatchItem[] = [];
    const seenSpam = new Set<string>();
    for (const item of spamMatches) {
      const key = `${item.keyword}:${item.location}`;
      if (!seenSpam.has(key)) {
        seenSpam.add(key);
        uniqueSpam.push(item);
      }
    }

    // Capture evidence screenshot of the offending sub-page if found
    let offendingPageScreenshot: AuditScreenshots["offendingPage"];
    if (firstOffendingPage) {
      const evidenceContext = await browser.newContext({
        viewport: { width: 1280, height: 800 },
      });
      try {
        await evidenceContext.route("**/*", (route) => {
          if (BLOCKED_RESOURCE_TYPES.has(route.request().resourceType())) {
            return route.abort();
          }
          return route.continue();
        });
        const evidencePage = await evidenceContext.newPage();
        await evidencePage.goto(firstOffendingPage.url, {
          waitUntil: "domcontentloaded",
          timeout: 5000,
        });
        const buf = await evidencePage.screenshot({ type: "jpeg", quality: 55, fullPage: false });
        offendingPageScreenshot = {
          url: firstOffendingPage.url,
          reason: firstOffendingPage.reason,
          image: `data:image/jpeg;base64,${buf.toString("base64")}`,
        };
      } catch {
        // Ignore screenshot capture error on unreachable sub-page
      } finally {
        await evidenceContext.close().catch(() => {});
      }
    }

    return {
      httpStatus,
      loadTimeMs,
      mobileOverflow,
      mobileScrollWidth: mobileMetrics.scrollWidth,
      mobileClientWidth: mobileMetrics.clientWidth,
      desktopOverflow,
      consoleErrors,
      checkedLinksCount: sortedCandidates.length,
      brokenLinks,
      spamMatches: uniqueSpam,
      granularFindings: {
        brokenImages,
        emptyPages,
        deadNavLinks,
        leakedErrors,
        contentQuality,
        overlappingFixedElements: mobileMetrics.overlappingFixedCount,
      },
      screenshots: {
        mobile: mobileScreenshot,
        desktop: desktopScreenshot,
        offendingPage: offendingPageScreenshot,
      },
    };
  } catch {
    return fetchSiteFallback(normalizedUrl);
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
}
