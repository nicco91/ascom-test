import {
  cleanup,
  render,
  screen,
  within,
  renderHook,
  fireEvent,
} from "@testing-library/react";
import { afterEach, test, expect, vi } from "vitest";
import { createPatientColumns } from "@/features/patients/lib/patient-columns";
import { usePatientGrid } from "@/features/patients/hooks/use-patient-grid";
import { PatientTable } from "./patient-table";
afterEach(cleanup);
test("associates demographics, counts and alarms with the correct patient", () => {
  const patients = [
    {
      id: 1,
      familyName: "Vale",
      givenName: "Alex",
      sex: "X",
      birthDate: "1999-05-04T00:00:00",
      parameters: [{ alarm: false }, { alarm: true }],
    },
    { id: 2, parameters: null },
    { id: 3, sex: "M" },
    { id: 4, sex: "F" },
  ];
  const columns = createPatientColumns(() => {});
  const { result } = renderHook(() => usePatientGrid(patients, columns, false));
  const onOpen = vi.fn();
  render(
    <PatientTable
      table={result.current.table}
      emptyState={null}
      onOpen={onOpen}
    />,
  );
  fireEvent.click(
    screen.getByRole("button", { name: "View details for Alex Vale" }),
  );
  expect(onOpen).toHaveBeenCalledWith(patients[0]);
  const table = within(screen.getByRole("table", { name: "Patients" }));
  expect(table.getAllByRole("columnheader").map((h) => h.textContent)).toEqual([
    "Family name",
    "Given name",
    "Sex",
    "Birth date",
    "Parameters",
    "Status",
    "Actions",
  ]);
  const row = within(
    table.getByRole("row", { name: /^Vale Alex X 4 May 1999 2 Alarm/ }),
  );
  expect(
    row
      .getByRole("button", { name: "View details for Alex Vale" })
      .closest("td"),
  ).toBe(row.getAllByRole("cell").at(-1));
  expect(table.getByRole("row", { name: /^— — — — 0 None/ })).toBeTruthy();
  for (const name of ["Male", "Female"])
    expect(table.getByRole("cell", { name })).toBeTruthy();
  expect(screen.getByRole("group", { name: "Patients" }).tabIndex).toBe(0);
});
