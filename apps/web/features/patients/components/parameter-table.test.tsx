import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, test, expect } from "vitest";
import { ParameterTable } from "./parameter-table";
afterEach(cleanup);

test("exposes read-only readings including zero and missing fields", () => {
  render(
    <ParameterTable
      parameters={[{ name: "Pulse", value: 0, alarm: true }, { name: null }]}
    />,
  );
  const table = within(screen.getByRole("table", { name: "Parameters" }));
  expect(table.getByRole("row", { name: "Pulse 0 Alarm" })).toBeTruthy();
  expect(table.getByRole("row", { name: "— — None" })).toBeTruthy();
  expect(table.queryByRole("textbox")).toBeNull();
  expect(screen.getByRole("group", { name: "Parameters" }).tabIndex).toBe(0);
});
test.each([null, undefined, []])("handles empty readings %j", (parameters) => {
  render(<ParameterTable parameters={parameters} />);
  expect(screen.getByText("No parameters available.")).toBeTruthy();
});
