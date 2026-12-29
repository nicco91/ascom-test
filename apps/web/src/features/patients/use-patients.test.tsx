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
      new URL("/api/Patient/GetList", window.location.origin).href,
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

test("loads parameters and normalizes missing and nullable lists", async () => {
  const parameters = [{ id: 4, name: null, value: 12.5, alarm: true }];
  const result = read(
    HttpResponse.json([
      { id: 1, parameters },
      { id: 2, parameters: null, familyName: null, sex: null },
      { id: 3 },
    ]),
  );
  expect(result.current.isPending).toBe(true);
  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  expect(result.current.data?.map((row) => row.parameters)).toEqual([
    parameters,
    [],
    [],
  ]);
});
test("accepts an empty collection", async () => {
  const result = read(HttpResponse.json([]));
  await waitFor(() => expect(result.current.data).toEqual([]));
});
test.each([
  ["malformed payload", HttpResponse.json({})],
  ["invalid JSON", new HttpResponse("{")],
  ["HTTP failure", new HttpResponse(null, { status: 500 })],
  ["network failure", HttpResponse.error()],
] as const)("reports %s", async (_, response) => {
  const result = read(response);
  await waitFor(() => expect(result.current.isError).toBe(true));
  expect(result.current.data).toBeUndefined();
});
