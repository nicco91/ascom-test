import { afterEach, expect, test, vi } from "vitest";
import { requestJson } from "./http-client";

afterEach(() => {
  vi.unstubAllGlobals();
});

test("requests uncached same-origin JSON without redirects", async () => {
  const fetchMock = vi.fn(async (request: Request) => {
    expect(request.url).toBe(
      new URL("/api/items", window.location.origin).href,
    );
    expect(request.cache).toBe("no-store");
    expect(request.mode).toBe("same-origin");
    expect(request.redirect).toBe("error");
    return Response.json([]);
  });
  vi.stubGlobal("fetch", fetchMock);
  expect(
    await requestJson("items", (value) => value, { method: "GET" }),
  ).toEqual([]);
  expect(fetchMock).toHaveBeenCalledOnce();
});

test("preserves caller cancellation", async () => {
  const controller = new AbortController();
  controller.abort();
  await expect(
    requestJson("items", (value) => value, {
      method: "GET",
      signal: controller.signal,
    }),
  ).rejects.toBe(controller.signal.reason);
});

test("serializes PATCH as JSON and never retries a failed write", async () => {
  const fetchMock = vi.fn(async (request: Request) => {
    expect(request.method).toBe("PATCH");
    expect(request.redirect).toBe("error");
    expect(request.headers.get("content-type")).toContain("application/json");
    expect(await request.json()).toEqual({ name: "Test" });
    return new Response("private", { status: 502 });
  });
  vi.stubGlobal("fetch", fetchMock);
  await expect(
    requestJson("items/1", (value) => value, {
      method: "PATCH",
      json: { name: "Test" },
    }),
  ).rejects.toMatchObject({ code: "upstream" });
  expect(fetchMock).toHaveBeenCalledOnce();
});

test("propagates cancellation to an in-flight read", async () => {
  const controller = new AbortController();
  const started = Promise.withResolvers<Request>();
  vi.stubGlobal("fetch", (request: Request) => {
    started.resolve(request);
    return new Promise<Response>((_, reject) => {
      request.signal.addEventListener("abort", () =>
        reject(request.signal.reason),
      );
    });
  });
  const result = requestJson("items", (value) => value, {
    method: "GET",
    signal: controller.signal,
  });
  const request = await started.promise;
  controller.abort();
  expect(request.signal.aborted).toBe(true);
  await expect(result).rejects.toBe(controller.signal.reason);
});

test("does not retry a transient GET error inside Ky", async () => {
  const fetchMock = vi.fn(async () => new Response(null, { status: 503 }));
  vi.stubGlobal("fetch", fetchMock);
  await expect(
    requestJson("items", (value) => value, { method: "GET" }),
  ).rejects.toMatchObject({ status: 503 });
  expect(fetchMock).toHaveBeenCalledOnce();
});
