import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterEach, beforeAll, afterAll, test, expect } from "vitest";
import { QueryProvider } from "@/app/query-provider";
import { PatientList } from "./patient-list";

const server = setupServer();
const url = new URL("/api/patients", window.location.origin).href;
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  cleanup();
  server.resetHandlers();
});
afterAll(() => server.close());

test("announces loading and an empty result", async () => {
  server.use(http.get(url, () => HttpResponse.json([])));
  render(<PatientList />, { wrapper: QueryProvider });
  expect(screen.getByRole("status").textContent).toContain("Loading patients");
  expect(
    await screen.findByRole("cell", { name: /No patients available/ }),
  ).toBeTruthy();
  expect(screen.queryByRole("searchbox")).toBeNull();
});
test("recovers from a failed read on retry", async () => {
  server.use(http.get(url, () => new HttpResponse(null, { status: 503 })));
  render(<PatientList />, { wrapper: QueryProvider });
  expect(await screen.findByRole("alert")).toBeTruthy();
  server.use(
    http.get(url, () => HttpResponse.json([{ id: 1, givenName: "Alex" }])),
  );
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByRole("cell", { name: "Alex" })).toBeTruthy();
});
