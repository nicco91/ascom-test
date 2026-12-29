// @vitest-environment node
import { afterEach, expect, test, vi } from "vitest";
import { proxy } from "./proxy";

afterEach(() => {
  vi.unstubAllEnvs();
});

test("allows matching HTTPS origins and rejects cross-site API requests", () => {
  vi.stubEnv("APP_ORIGIN", "https://example.org");
  const url = "https://example.org/api/patients";
  const headers = { host: "example.org", origin: "https://example.org" };
  expect(proxy(new Request(url, { headers }))).toBeUndefined();
  const rejection = proxy(
    new Request(url, {
      headers: { ...headers, "sec-fetch-site": "cross-site" },
    }),
  );
  expect(rejection?.status).toBe(403);
  expect(rejection?.headers.get("cache-control")).toContain("no-store");
});
