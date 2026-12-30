import { afterEach, expect, test, vi } from "vitest";
import { patientsClient } from "./patients-client";

afterEach(() => {
  vi.unstubAllGlobals();
});

test("requests uncached same-origin data with the caller's cancellation signal", async () => {
  const request = vi.fn<typeof fetch>(async () => Response.json([]));
  vi.stubGlobal("fetch", request);
  const { signal } = new AbortController();
  expect(await patientsClient.getAll(signal)).toEqual([]);
  expect(request).toHaveBeenCalledExactlyOnceWith(
    new URL("/api/patients", window.location.origin),
    { cache: "no-store", signal, redirect: "error" },
  );
});

test("rejects malformed BFF records before they reach the query cache", async () => {
  vi.stubGlobal("fetch", async () => Response.json([{ id: "invalid" }]));
  await expect(patientsClient.getAll()).rejects.toThrow("invalid-response");
});

test("prevents redirects on writes", async () => {
  const request = vi.fn<typeof fetch>(async () => Response.json({ id: 1 }));
  vi.stubGlobal("fetch", request);
  await patientsClient.update({ id: 1, changes: { sex: "F" } });
  expect(request).toHaveBeenCalledWith(
    new URL("/api/patients/1", window.location.origin),
    expect.objectContaining({ redirect: "error", method: "PATCH" }),
  );
});

test("preserves caller cancellation", async () => {
  const controller = new AbortController();
  controller.abort();
  vi.stubGlobal("fetch", async () => {
    throw controller.signal.reason;
  });
  await expect(patientsClient.getAll(controller.signal)).rejects.toBe(
    controller.signal.reason,
  );
});
