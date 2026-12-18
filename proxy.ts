import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const publicPage = path.startsWith("/login")
    || path.startsWith("/recuperar")
    || path.startsWith("/privacidad")
    || path.startsWith("/terminos");
  const publicApi = ["/api/auth/login", "/api/auth/register", "/api/auth/password-reset", "/api/auth/refresh", "/api/auth/logout"]
    .some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
  const hasSession = request.cookies.has("nm_session");
  if (!publicPage && !publicApi && !hasSession) {
    if (path.startsWith("/api/")) return NextResponse.json({ error: "Autenticación requerida." }, { status: 401 });
    return NextResponse.redirect(new URL("/login", request.url));
  }
  const stateChanging = !["GET", "HEAD", "OPTIONS"].includes(request.method);
  const origin = request.headers.get("origin");
  const allowedOrigins = new Set((process.env.NEXT_ALLOWED_ORIGINS || request.nextUrl.origin)
    .split(",").map((value) => value.trim()).filter(Boolean));
  allowedOrigins.add(request.nextUrl.origin);
  if (stateChanging && origin && !allowedOrigins.has(origin)) {
    return NextResponse.json({ error: "Origen no permitido." }, { status: 403 });
  }
  const response = NextResponse.next();
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  response.headers.set("Cross-Origin-Resource-Policy", "same-origin");
  response.headers.set("Content-Security-Policy-Report-Only", "default-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self';");
  if (process.env.NODE_ENV === "production") response.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
  return response;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
