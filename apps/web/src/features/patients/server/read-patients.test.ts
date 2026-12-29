// @vitest-environment node
import { afterEach, expect, test, vi } from "vitest";
import { readPatients } from "./read-patients";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

test("requests only the fixed list URL using server credentials", async () => {
  vi.stubEnv("PATIENT_API_USERNAME", "synthetic");
  vi.stubEnv("PATIENT_API_PASSWORD", "test");
  const upstream = vi.fn<typeof fetch>(async () =>
    Response.json([{ id: 1, parameters: null }]),
  );
  vi.stubGlobal("fetch", upstream);
  expect(await readPatients(new AbortController().signal)).toEqual({
    status: 200,
    patients: [{ id: 1, parameters: null }],
  });
  const request = upstream.mock.calls[0]?.[0];
  if (!(request instanceof Request)) throw new Error("Missing request");
  expect(request.url).toBe(
    "https://mobile.digistat.it/CandidateApi/Patient/GetList",
  );
  expect(request.method).toBe("GET");
  expect(request.headers.get("Authorization")).toBe(
    "Basic " + Buffer.from("synthetic:test").toString("base64"),
  );
  expect(request.redirect).toBe("error");
  expect(request.cache).toBe("no-store");
});
