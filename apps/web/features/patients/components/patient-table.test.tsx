import { render, screen, within } from "@testing-library/react";
import { test, expect } from "vitest";
import { PatientTable } from "./patient-table";

test("associates demographics, counts and alarms with the correct patient", () => {
  render(
    <PatientTable
      patients={[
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
      ]}
    />,
  );
  const table = within(screen.getByRole("table", { name: "Patients" }));
  expect(table.getAllByRole("columnheader").map((h) => h.textContent)).toEqual([
    "Family name",
    "Given name",
    "Sex",
    "Birth date",
    "Parameters",
    "Status",
  ]);
  expect(
    table.getByRole("row", { name: "Vale Alex X 4 May 1999 2 Alarm" }),
  ).toBeTruthy();
  expect(table.getByRole("row", { name: "— — — — 0 None" })).toBeTruthy();
  for (const name of ["Male", "Female"])
    expect(table.getByRole("cell", { name })).toBeTruthy();
  expect(screen.getByRole("group", { name: "Patients" }).tabIndex).toBe(0);
});
