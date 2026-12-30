import { apiError } from "@/app/api/_lib/api-response";

function trustedOrigin(url: URL) {
  const configured = process.env.APP_ORIGIN;
  if (!configured) {
    return url.hostname === "127.0.0.1" && url.protocol === "http:"
      ? url.origin
      : null;
  }

  const allowed = URL.parse(configured);
  if (
    !allowed ||
    !["http:", "https:"].includes(allowed.protocol) ||
    allowed.username ||
    allowed.password ||
    allowed.pathname !== "/" ||
    allowed.search ||
    allowed.hash
  )
    return null;
  return allowed.origin;
}

export function validateRequestOrigin(request: Request) {
  const url = new URL(request.url);
  const host = request.headers.get("host");
  // Next.js rewrites loopback IPs to localhost in request.url, but preserves Host.
  if (url.hostname === "localhost" && host?.split(":")[0] === "127.0.0.1") {
    url.hostname = "127.0.0.1";
  }
  const origin = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");
  if (
    url.origin !== trustedOrigin(url) ||
    host !== url.host ||
    (request.method === "PATCH" && !origin) ||
    (origin !== null && origin !== url.origin) ||
    (site !== null && site !== "same-origin")
  ) {
    return apiError(403);
  }
}
