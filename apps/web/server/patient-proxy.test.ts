// @vitest-environment node
import { createServer } from "node:http";
import { once } from "node:events";
import { afterEach, expect, test, vi } from "vitest";
import { patientProxy } from "./patient-proxy";

const request = globalThis.fetch;
const upstream = vi.fn<typeof fetch>();
const env = { PATIENT_API_USERNAME: "test", PATIENT_API_PASSWORD: "synthetic" };
const path = "/api/Patient/GetList";
async function probe(
  url = path,
  options: RequestInit = {},
  credentials: Record<string, string> = env,
) {
  vi.stubGlobal("fetch", upstream);
  const handler = patientProxy(credentials);
  const server = createServer((req, res) =>
    handler(req, res, () => res.end("next")),
  );
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  try {
    const address = server.address();
    if (!address || typeof address === "string") throw Error("Missing port");
    const response = await request(
      `http://127.0.0.1:${address.port}${url}`,
      options,
    );
    return [response.status, await response.text()];
  } finally {
    server.close();
  }
}
afterEach(() => {
  vi.unstubAllGlobals();
  upstream.mockReset();
});
test("rejects unauthorized routes, origins, methods and missing configuration locally", async () => {
  expect(await probe("/")).toEqual([200, "next"]);
  expect(await probe(path + "?x")).toEqual([404, ""]);
  expect(await probe(path, { method: "POST" })).toEqual([405, ""]);
  expect(
    await probe(path, { headers: { Origin: "https://example.org" } }),
  ).toEqual([403, ""]);
  expect(await probe(path, {}, {})).toEqual([503, ""]);
  expect(upstream).not.toHaveBeenCalled();
});
test("blocks unlisted patient actions before forwarding credentials", async () => {
  expect(await probe("/api/Patient/Update", { method: "POST" })).toEqual([
    404,
    "",
  ]);
  expect(await probe("/api/Patient/Get/1")).toEqual([404, ""]);
  expect(upstream).not.toHaveBeenCalled();
});
test("uses fixed upstream and server authorization", async () => {
  upstream.mockResolvedValueOnce(Response.json([]));
  expect(await probe()).toEqual([200, "[]"]);
  expect(upstream).toHaveBeenCalledWith(
    "https://mobile.digistat.it/CandidateApi/Patient/GetList",
    expect.objectContaining({
      method: "GET",
      redirect: "error",
      headers: {
        Authorization:
          "Basic " + Buffer.from("test:synthetic").toString("base64"),
      },
    }),
  );
});
test("suppresses upstream errors", async () => {
  upstream
    .mockResolvedValueOnce(new Response("private", { status: 401 }))
    .mockRejectedValueOnce(Error("private"));
  expect(await probe()).toEqual([401, ""]);
  expect(await probe()).toEqual([502, ""]);
});
