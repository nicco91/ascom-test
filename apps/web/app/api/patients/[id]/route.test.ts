// @vitest-environment node
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import {
  beforeAll,
  beforeEach,
  afterEach,
  afterAll,
  expect,
  test,
  vi,
} from "vitest";
import { PATCH } from "./route";
const server = setupServer();
const endpoint = "https://mobile.digistat.it/CandidateApi/Patient/GetList";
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
const updateUrl = "https://mobile.digistat.it/CandidateApi/Patient/Update";
function patch(body: string, type = "application/json", query = "", id = "1") {
  return PATCH(
    new Request("http://127.0.0.1:3000/api/patients/" + id + query, {
      method: "PATCH",
      headers: { "Content-Type": type },
      body,
    }),
    { params: Promise.resolve({ id }) },
  );
}
const edit = JSON.stringify({ givenName: "Ari" });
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
  const response = await patch(edit);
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
  expect((await patch(edit, "text/plain")).status).toBe(415);
  expect((await patch(edit, "application/json", "?extra")).status).toBe(400);
  expect((await patch("{")).status).toBe(400);
  expect((await patch(JSON.stringify({ parameters: [] }))).status).toBe(400);
  expect((await patch(edit)).status).toBe(404);
  vi.stubEnv("PATIENT_API_PASSWORD", "");
  expect((await patch(edit)).status).toBe(503);
  expect(write).not.toHaveBeenCalled();
});
test("never exposes an upstream update error", async () => {
  server.use(
    http.get(endpoint, () => HttpResponse.json([{ id: 1 }])),
    http.post(updateUrl, () => new HttpResponse("private", { status: 500 })),
  );
  const response = await patch(edit);
  expect(response.status).toBe(502);
  expect(await response.text()).toBe("");
});

test.each(["1e2", "1.5", "01", "2147483648", "abc"])(
  "rejects malformed identity %s",
  async (id) => {
    expect((await patch(edit, "application/json", "", id)).status).toBe(400);
  },
);
test("rejects an ID in the body", async () => {
  expect(
    (await patch(JSON.stringify({ id: 2, givenName: "Ari" }))).status,
  ).toBe(400);
});
