// @vitest-environment node
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  expect,
  test,
  vi,
} from "vitest";
import { GET, HEAD } from "./route";

const server = setupServer();
const endpoint = "https://mobile.digistat.it/CandidateApi/Patient/GetList";
const host = "127.0.0.1:3000";
function request(headers: Record<string, string> = {}, query = "") {
  return new Request(`http://${host}/api/patients${query}`, {
    headers: { host, ...headers },
  });
}
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
beforeEach(() => {
  vi.stubEnv("APP_ORIGIN", undefined);
  vi.stubEnv("PATIENT_API_USERNAME", "test");
  vi.stubEnv("PATIENT_API_PASSWORD", "synthetic");
});
afterEach(() => {
  server.resetHandlers();
  vi.unstubAllEnvs();
});
afterAll(() => server.close());

test("returns only validated records without caching", async () => {
  const patients = [{ id: 1, parameters: null }];
  server.use(
    http.get(endpoint, () =>
      HttpResponse.json(patients, { headers: { "X-Private": "hidden" } }),
    ),
  );
  const response = await GET(request({ "sec-fetch-site": "same-origin" }));
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual(patients);
  expect(response.headers.get("cache-control")).toContain("no-store");
  expect(response.headers.has("x-private")).toBe(false);
});
test("rejects foreign requests, unsupported inputs and missing credentials locally", async () => {
  const upstream = vi.fn(() => HttpResponse.json([]));
  server.use(http.get(endpoint, upstream));
  expect(HEAD().status).toBe(405);
  expect((await GET(request({ host: "example.org" }))).status).toBe(403);
  expect((await GET(request({ origin: "https://example.org" }))).status).toBe(
    403,
  );
  expect((await GET(request({ "sec-fetch-site": "cross-site" }))).status).toBe(
    403,
  );
  expect((await GET(request({}, "?url=x"))).status).toBe(400);
  vi.stubEnv("PATIENT_API_PASSWORD", undefined);
  expect((await GET(request())).status).toBe(503);
  expect(upstream).not.toHaveBeenCalled();
});
test.each([
  ["malformed records", HttpResponse.json([{ familyName: "private" }])],
  ["invalid JSON", new HttpResponse("{")],
  ["HTTP errors", new HttpResponse("private", { status: 401 })],
  ["network errors", HttpResponse.error()],
] as const)("suppresses %s", async (_, upstream) => {
  server.use(http.get(endpoint, () => upstream));
  const response = await GET(request());
  expect(response.status).toBe(502);
  expect(await response.text()).toBe("");
});
