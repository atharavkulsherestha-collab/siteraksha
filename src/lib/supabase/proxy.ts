import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getPublicOrigin, getSupabaseEnv } from "./config";

export async function updateSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Never block public pages with remote Supabase auth round-trips
  const isProtected = pathname.startsWith("/dashboard") || pathname.startsWith("/admin");
  const isLogin = pathname === "/login";

  if (!isProtected && !isLogin) {
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  const { url, key } = getSupabaseEnv();

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  const publicOrigin = getPublicOrigin(request);

  if (!session && isProtected) {
    const loginUrl = new URL("/login", publicOrigin);
    loginUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (session && isLogin) {
    const nextParam = request.nextUrl.searchParams.get("next");
    const target = nextParam && nextParam.startsWith("/") ? nextParam : "/dashboard";
    return NextResponse.redirect(new URL(target, publicOrigin));
  }

  return supabaseResponse;
}
