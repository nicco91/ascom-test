import { validateRequestOrigin } from "@/security/validate-request-origin";

export function proxy(request: Request) {
  return validateRequestOrigin(request);
}

export const config = { matcher: "/api/:path*" };
