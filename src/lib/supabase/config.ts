import type { NextRequest } from "next/server";

export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in environment."
    );
  }

  return { url, key };
}

function isInvalidPublicHost(host: string): boolean {
  const lower = host.toLowerCase();
  if (lower.startsWith("0.0.0.0")) return true;
  if (
    process.env.NODE_ENV === "production" &&
    (lower.startsWith("localhost") || lower.startsWith("127.0.0.1"))
  ) {
    return true;
  }
  return false;
}

export function getPublicOrigin(request: NextRequest | Request): string {
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  if (forwardedHost && !isInvalidPublicHost(forwardedHost)) {
    const forwardedProto =
      request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
    return `${forwardedProto}://${forwardedHost}`;
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  if (siteUrl) {
    return siteUrl;
  }

  if ("nextUrl" in request && request.nextUrl?.origin) {
    return request.nextUrl.origin;
  }

  return new URL(request.url).origin;
}

export function getClientPublicOrigin(): string {
  const envSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (!isInvalidPublicHost(host)) {
      return window.location.origin;
    }
  }
  return envSiteUrl || "https://siteraksha.onrender.com";
}
