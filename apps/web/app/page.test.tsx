import { QueryProvider } from "./query-provider";
import { vi } from "vitest";
vi.mock("@/features/patients/api/patients-client", () => ({
  patientsClient: { getAll: () => new Promise(() => {}) },
}));
import { render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import Page from "./page";

test("identifies the patient management page in the main landmark", () => {
  render(<Page />, { wrapper: QueryProvider });
  const main = within(screen.getByRole("main"));
  expect(
    main.getByRole("heading", { level: 1, name: "Patient management" }),
  ).toBeTruthy();
});
