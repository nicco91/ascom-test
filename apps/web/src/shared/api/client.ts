import createClient from "openapi-fetch";
import type { paths } from "./openapi.generated";

export const api = createClient<paths>({
  fetch: (request) => globalThis.fetch(request),
  baseUrl: new URL("/api", window.location.origin).href,
});
