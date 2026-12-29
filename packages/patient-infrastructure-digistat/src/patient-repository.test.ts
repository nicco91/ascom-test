// @vitest-environment node
import { afterEach, expect, test, vi } from "vitest";
import { PatientReadError } from "@ascom/patient-core";
import { createPatientRepository } from "./index";

afterEach(() => {
  vi.unstubAllGlobals();
});

test("requests only the fixed list URL using server credentials", async () => {
  const upstream = vi.fn<typeof fetch>(async () =>
    Response.json([{ id: 1, parameters: null }]),
  );
  vi.stubGlobal("fetch", upstream);
  const repository = createPatientRepository({
    username: "synthetic",
    password: "test",
  });
  expect(await repository.getPatients(new AbortController().signal)).toEqual([
    { id: 1, parameters: null },
  ]);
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
test.each([Response.json([{}]), new Response("private", { status: 403 })])(
  "sanitizes invalid and unsuccessful responses",
  async (response) => {
    vi.stubGlobal("fetch", async () => response);
    await expect(
      createPatientRepository({
        username: "test",
        password: "synthetic",
      }).getPatients(),
    ).rejects.toEqual(new PatientReadError());
  },
);
