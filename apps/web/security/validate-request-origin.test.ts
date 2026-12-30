// @vitest-environment node
import { afterEach, expect, test, vi } from "vitest";
import { validateRequestOrigin } from "./validate-request-origin";

afterEach(() => {
  vi.unstubAllEnvs();
});

function check(origin: string, headers: Record<string, string> = {}) {
  const request = new Request(origin + "/api/patients", {
    headers: { host: new URL(origin).host, ...headers },
  });
  return validateRequestOrigin(request)?.status;
}

test("restricts the default to HTTP on loopback", () => {
  vi.stubEnv("APP_ORIGIN", undefined);
  expect(check("http://127.0.0.1:4173")).toBeUndefined();
  expect(check("http://example.org")).toBe(403);
  expect(check("http://127.0.0.1:3000", { origin: "null" })).toBe(403);
});

test.each([
  "https://example.org",
  "https://example.org:8443",
  "http://127.0.0.1:3000",
])("allows a configured same-origin request to %s", (origin) => {
  vi.stubEnv("APP_ORIGIN", origin + "/");
  expect(
    check(origin, { origin, "sec-fetch-site": "same-origin" }),
  ).toBeUndefined();
});

test("rejects scheme, host, port and origin mismatches", () => {
  vi.stubEnv("APP_ORIGIN", "https://example.org");
  expect(check("http://example.org")).toBe(403);
  expect(check("https://example.org:8443")).toBe(403);
  expect(check("https://example.org", { host: "other.org" })).toBe(403);
  expect(check("https://example.org", { origin: "https://other.org" })).toBe(
    403,
  );
  expect(check("https://example.org", { "sec-fetch-site": "cross-site" })).toBe(
    403,
  );
});

test.each([
  "bad",
  "ftp://example.org",
  "https://user@example.org",
  "https://example.org/path",
  "https://example.org?q=1",
  "https://example.org/#x",
])("fails closed for %s", (config) => {
  vi.stubEnv("APP_ORIGIN", config);
  expect(check("https://example.org")).toBe(403);
});

test("accepts Next.js loopback normalization only for the matching port", () => {
  vi.stubEnv("APP_ORIGIN", "http://127.0.0.1:4173");
  const headers = { host: "127.0.0.1:4173", origin: "http://127.0.0.1:4173" };
  expect(check("http://localhost:4173", headers)).toBeUndefined();
  expect(check("http://localhost:3000", headers)).toBe(403);
  expect(check("http://localhost:4173")).toBe(403);
});

test("requires a matching origin on PATCH", () => {
  vi.stubEnv("APP_ORIGIN", undefined);
  const origin = "http://127.0.0.1:3000";
  const patch = (headers: Record<string, string>) =>
    validateRequestOrigin(
      new Request(origin + "/api/patients", {
        method: "PATCH",
        headers: { host: "127.0.0.1:3000", ...headers },
      }),
    );
  expect(patch({})?.status).toBe(403);
  expect(patch({ origin: "https://example.org" })?.status).toBe(403);
  expect(patch({ origin })).toBeUndefined();
});
