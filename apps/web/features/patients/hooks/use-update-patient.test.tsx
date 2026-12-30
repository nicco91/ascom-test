import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, renderHook } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { beforeAll, afterAll, afterEach, test, expect, vi } from "vitest";
import { useUpdatePatient } from "./use-update-patient";
import { PATIENTS_KEY } from "./use-patients";

const server = setupServer();
const url = new URL("/api/patients/1", window.location.origin).href;
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  cleanup();
  server.resetHandlers();
});
afterAll(() => server.close());
const input = { id: 1, changes: { familyName: "Lane" } };
function setup() {
  const client = new QueryClient();
  client.setQueryData(PATIENTS_KEY, [{ id: 1 }, { id: 2 }]);
  const { result } = renderHook(useUpdatePatient, {
    wrapper: ({ children }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
  return { client, save: result.current.mutateAsync };
}
test("sends only the changes and refreshes the matching cached row", async () => {
  const record = { id: 1, familyName: "Lane", parameters: null };
  const sent = vi.fn();
  server.use(
    http.patch(url, async ({ request }) => {
      sent(await request.json());
      return HttpResponse.json(record);
    }),
  );
  const { client, save } = setup();
  await act(async () => {
    await save(input);
  });
  expect(sent).toHaveBeenCalledExactlyOnceWith(input.changes);
  expect(client.getQueryData(PATIENTS_KEY)).toEqual([record, { id: 2 }]);
  expect(client.getQueryState(PATIENTS_KEY)?.isInvalidated).toBe(true);
});
test.each([
  HttpResponse.json({ id: 1 }, { status: 201 }),
  HttpResponse.json({ id: 2 }),
  HttpResponse.json({}),
  new HttpResponse("private", { status: 502 }),
])("does not retry or cache a failed update", async (response) => {
  const handler = vi.fn(() => response);
  server.use(http.patch(url, handler));
  const { client, save } = setup();
  await act(async () => {
    await expect(save(input)).rejects.toThrow();
  });
  expect(handler).toHaveBeenCalledOnce();
  expect(client.getQueryData(PATIENTS_KEY)).toEqual([{ id: 1 }, { id: 2 }]);
});

test.each([
  [400, "invalid-request"],
  [415, "invalid-request"],
  [403, "forbidden"],
  [404, "not-found"],
  [502, "upstream"],
  [503, "service-unavailable"],
  [500, "unexpected-status"],
] as const)(
  "classifies PATCH %i without exposing the body",
  async (status, code) => {
    server.use(http.patch(url, () => new HttpResponse("private", { status })));
    const { save } = setup();
    await act(async () => {
      await expect(save(input)).rejects.toMatchObject({
        code,
        status,
        message: `${code} (HTTP ${status})`,
      });
    });
  },
);
