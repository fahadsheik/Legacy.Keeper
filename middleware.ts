import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import PocketBase from "pocketbase";

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();

  // Add CORS headers
  res.headers.set("Access-Control-Allow-Origin", "*");
  res.headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");

  try {
    // Allow all API routes to pass through without authentication checks
    if (req.nextUrl.pathname.startsWith("/api/")) {
      return res;
    }

    // Operations portal has its own auth — let the layout handle it
    if (req.nextUrl.pathname.startsWith("/operations")) {
      return res;
    }

    // Support portal has its own auth — let the layout handle it
    if (req.nextUrl.pathname.startsWith("/support")) {
      return res;
    }

    // Restore PocketBase auth from cookie
    const pb = new PocketBase(
      process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090"
    );

    // pb_auth cookie value is JSON: { token, record }
    const pbAuthCookie = req.cookies.get("pb_auth")?.value;
    if (pbAuthCookie) {
      try {
        const { token, record } = JSON.parse(pbAuthCookie);
        if (token && record) {
          pb.authStore.save(token, record);
        }
      } catch {
        // Invalid cookie — treat as unauthenticated
      }
    }

    const isAuthenticated = pb.authStore.isValid;
    const userId = pb.authStore.model?.id as string | undefined;

    const isPublicPage =
      req.nextUrl.pathname === "/" ||
      req.nextUrl.pathname.startsWith("/auth") ||
      req.nextUrl.pathname.startsWith("/landing") ||
      req.nextUrl.pathname.startsWith("/resources/blogs") ||
      req.nextUrl.pathname.startsWith("/test-auth") ||
      req.nextUrl.pathname.startsWith("/trustee-onboarding") ||
      req.nextUrl.pathname.startsWith("/trustee-hub") ||
      req.nextUrl.pathname.startsWith("/nominee-onboarding") ||
      req.nextUrl.pathname.startsWith("/nominee-view") ||
      req.nextUrl.pathname.startsWith("/verify-trustee") ||
      req.nextUrl.pathname.startsWith("/verify-nominee") ||
      req.nextUrl.pathname.startsWith("/debt-loan-approval") ||
      req.nextUrl.pathname === "/trial-expired" ||
      req.nextUrl.pathname === "/admin/login";

    if (!isAuthenticated && !isPublicPage) {
      const isAdminRoute = req.nextUrl.pathname.startsWith("/admin");
      const redirectUrl = req.nextUrl.clone();
      redirectUrl.pathname = isAdminRoute ? "/admin/login" : "/";
      redirectUrl.searchParams.set("redirectedFrom", req.nextUrl.pathname);
      return NextResponse.redirect(redirectUrl);
    }

    if (isAuthenticated) {
      if (req.nextUrl.pathname === "/admin/login") {
        // Only redirect regular users away from admin/login.
        // Support and ops staff may land here after their session expires —
        // let the admin login page handle them so they can re-authenticate.
        const hasSupportAuth = !!req.cookies.get("support_auth")?.value;
        const hasOpsAuth     = !!req.cookies.get("ops_auth")?.value;
        if (!hasSupportAuth && !hasOpsAuth) {
          const redirectUrl = req.nextUrl.clone();
          redirectUrl.pathname = "/dashboard";
          return NextResponse.redirect(redirectUrl);
        }
        // Staff with expired portal session — let them log in again
        return res;
      }

      if (req.nextUrl.pathname.startsWith("/auth")) {
        const redirectUrl = req.nextUrl.clone();
        redirectUrl.pathname = "/dashboard";
        return NextResponse.redirect(redirectUrl);
      }
    }
  } catch (error) {
    console.error("Middleware error:", error);
    return res;
  }

  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
