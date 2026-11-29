
import { next } from "@vercel/functions";
import { isValidSessionToken } from "./auth.js";

const COOKIE_NAME = "golf_session";
const PUBLIC_PATHS = new Set([
  "/",
  "/index.html",
  "/css/login.css",
  "/js/login.js",
  "/api/login"
]);

function isValidSession(request) {
  const secret = process.env.SESSION_SECRET;

  if (!secret) return false;

  const cookieHeader = request.headers.get("cookie") || "";

  const cookie = cookieHeader
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${COOKIE_NAME}=`));

  if (!cookie) return false;

  const token = cookie.slice(COOKIE_NAME.length + 1);
  return isValidSessionToken(token, secret);
}

export default function middleware(request) {
  const url = new URL(request.url);

  if (
    (url.pathname === "/" || url.pathname === "/index.html") &&
    isValidSession(request)
  ) {
    return new Response(null, {
      status: 307,
      headers: {
        Location: "/Private/index.html",
        "Cache-Control": "no-store"
      }
    });
  }

  if (PUBLIC_PATHS.has(url.pathname)) {
    return next();
  }

  if (!isValidSession(request)) {
    return new Response(null, {
      status: 307,
      headers: {
        Location: "/?login=required",
        "Cache-Control": "no-store"
      }
    });
  }

  // Valid session: continue to the requested website page.
  return next();
}

export const config = {
  runtime: "nodejs",
  matcher: ["/((?!api/login$).*)"]
};
