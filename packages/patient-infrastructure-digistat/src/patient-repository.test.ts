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

test("posts the complete record and accepts an empty success body", async () => {
  const upstream = vi.fn<typeof fetch>(
    async () => new Response(null, { status: 200 }),
  );
  vi.stubGlobal("fetch", upstream);
  const patient = { id: 1, sex: null, parameters: [{ value: 0 }] };
  await createPatientRepository({
    username: "test",
    password: "synthetic",
  }).updatePatient(patient);
  const request = upstream.mock.calls[0]?.[0];
  if (!(request instanceof Request)) throw new Error("Missing update");
  expect(request.method).toBe("POST");
  expect(request.url).toBe(
    "https://mobile.digistat.it/CandidateApi/Patient/Update",
  );
  expect(await request.json()).toEqual(patient);
  expect(request.redirect).toBe("error");
});
test.each([204, 500])(
  "rejects undocumented status %i without retry",
  async (status) => {
    const upstream = vi.fn(async () => new Response(null, { status }));
    vi.stubGlobal("fetch", upstream);
    await expect(
      createPatientRepository({
        username: "test",
        password: "synthetic",
      }).updatePatient({ id: 1 }),
    ).rejects.toThrow("Unable to update patient.");
    expect(upstream).toHaveBeenCalledOnce();
  },
);
