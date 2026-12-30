import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, cleanup, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, expect, test } from "vitest";
import { usePatients } from "./use-patients";

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  cleanup();
  server.resetHandlers();
});
afterAll(() => server.close());

function read(response: Response) {
  server.use(
    http.get(
      new URL("/api/patients", window.location.origin).href,
      () => response,
    ),
  );
  const client = new QueryClient({
    defaultOptions: { queries: { gcTime: Infinity } },
  });
  return renderHook(usePatients, {
    wrapper: ({ children }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  }).result;
}

test("preserves domain records, including null, absent and empty parameters", async () => {
  const patients = [
    { id: 1, parameters: [{ id: 4, name: null, value: 12.5, alarm: true }] },
    { id: 2, parameters: null, familyName: null, sex: null },
    { id: 3, sex: "X", givenName: null, birthDate: "2001-02-03T00:00:00" },
    { id: 4, parameters: [] },
  ];
  const result = read(HttpResponse.json(patients));
  expect(result.current.isPending).toBe(true);
  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  expect(result.current.data).toStrictEqual(patients);
});
test("accepts an empty collection", async () => {
  const result = read(HttpResponse.json([]));
  await waitFor(() => expect(result.current.data).toEqual([]));
});
test.each([
  [
    "unexpected success status",
    HttpResponse.json([], { status: 201 }),
    "unexpected-status",
  ],
  ["malformed payload", HttpResponse.json({}), "invalid-response"],
  ["invalid JSON", new HttpResponse("{"), "invalid-response"],
  ["network failure", HttpResponse.error(), "network"],
] as const)("reports %s", async (_, response, code) => {
  const result = read(response);
  await waitFor(() => expect(result.current.isError).toBe(true));
  expect(result.current.error).toMatchObject({ code });
  expect(result.current.data).toBeUndefined();
});

test("reports the HTTP status without exposing the response body", async () => {
  const result = read(new HttpResponse("private", { status: 503 }));
  await waitFor(() => expect(result.current.isError).toBe(true));
  expect(result.current.error?.message).toBe("service-unavailable (HTTP 503)");
  expect(result.current.data).toBeUndefined();
});
