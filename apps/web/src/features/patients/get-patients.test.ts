import { afterEach, expect, test, vi } from "vitest";
import { getPatients } from "./get-patients";
afterEach(() => {
  vi.unstubAllGlobals();
});
test("rejects unsuccessful reads without exposing response content", async () => {
  vi.stubGlobal("fetch", async () => new Response("private", { status: 503 }));
  await expect(getPatients()).rejects.toThrow(
    "Unable to load patients (HTTP 503).",
  );
});
