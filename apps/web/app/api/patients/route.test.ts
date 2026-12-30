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
import { GET, HEAD, POST } from "./route";

const server = setupServer();
const endpoint = "https://mobile.digistat.it/CandidateApi/Patient/GetList";
function request(query = "") {
  return new Request(`http://127.0.0.1:3000/api/patients${query}`);
}
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
beforeEach(() => {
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
  const response = await GET(request());
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual(patients);
  expect(response.headers.get("cache-control")).toContain("no-store");
  expect(response.headers.has("x-private")).toBe(false);
});
test("rejects unsupported inputs and missing credentials locally", async () => {
  const upstream = vi.fn(() => HttpResponse.json([]));
  server.use(http.get(endpoint, upstream));
  expect(HEAD().status).toBe(405);
  expect((await GET(request("?url=x"))).status).toBe(400);
  vi.stubEnv("PATIENT_API_PASSWORD", undefined);
  expect((await GET(request())).status).toBe(503);
  vi.stubEnv("PATIENT_API_PASSWORD", "synthetic");
  vi.stubEnv("PATIENT_API_USERNAME", "");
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

const updateUrl = "https://mobile.digistat.it/CandidateApi/Patient/Update";
function post(body: string, type = "application/json", query = "") {
  return POST(
    new Request(request(query), {
      method: "POST",
      headers: { "Content-Type": type },
      body,
    }),
  );
}
const edit = JSON.stringify({ id: 1, changes: { givenName: "Ari" } });
test("forwards the latest complete record and returns only the merged patient", async () => {
  const original = {
    id: 1,
    familyName: null,
    parameters: [{ value: 0 }],
    sex: "X",
  };
  const expected = { ...original, givenName: "Ari" };
  const received = vi.fn();
  server.use(
    http.get(endpoint, () => HttpResponse.json([original])),
    http.post(updateUrl, async ({ request }) => {
      received(await request.json());
      return new HttpResponse("undocumented");
    }),
  );
  const response = await post(edit);
  expect(response.status).toBe(200);
  expect(received).toHaveBeenCalledExactlyOnceWith(expected);
  expect(await response.json()).toEqual(expected);
  expect(response.headers.get("cache-control")).toContain("no-store");
});
test("rejects malformed, unauthorized fields and missing records before writing", async () => {
  const write = vi.fn(() => new HttpResponse());
  server.use(
    http.get(endpoint, () => HttpResponse.json([])),
    http.post(updateUrl, write),
  );
  expect((await post(edit, "text/plain")).status).toBe(415);
  expect((await post(edit, "application/json", "?extra")).status).toBe(400);
  expect((await post("{")).status).toBe(400);
  expect(
    (await post(JSON.stringify({ id: 1, changes: { parameters: [] } }))).status,
  ).toBe(400);
  expect((await post(edit)).status).toBe(404);
  vi.stubEnv("PATIENT_API_PASSWORD", "");
  expect((await post(edit)).status).toBe(503);
  expect(write).not.toHaveBeenCalled();
});
test("never exposes an upstream update error", async () => {
  server.use(
    http.get(endpoint, () => HttpResponse.json([{ id: 1 }])),
    http.post(updateUrl, () => new HttpResponse("private", { status: 500 })),
  );
  const response = await post(edit);
  expect(response.status).toBe(502);
  expect(await response.text()).toBe("");
});
