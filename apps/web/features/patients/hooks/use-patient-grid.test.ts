import { act, renderHook } from "@testing-library/react";
import { expect, test } from "vitest";
import { createPatientColumns } from "@/features/patients/lib/patient-columns";
import { usePatientGrid } from "./use-patient-grid";

test("keeps the filtered order when switching layouts and excludes actions from sorting", () => {
  const patients = [
    { id: 1, familyName: "Vale" },
    { id: 2, familyName: "Ari" },
    { id: 3, familyName: "Lee" },
  ];
  const columns = createPatientColumns(() => {});
  const view = renderHook(
    (mobile: boolean) => usePatientGrid(patients, columns, mobile),
    { initialProps: true },
  );
  const grid = () => view.result.current;
  expect(
    grid().toolbar.mobileSort?.options.map((option) => option.value),
  ).not.toContain("actions");
  act(() => {
    grid().toolbar.onSearch("a");
    grid().toolbar.mobileSort?.onChange("familyName", false);
  });
  view.rerender(false);
  expect(grid().toolbar.mobileSort).toBeUndefined();
  expect(
    grid()
      .table.getRowModel()
      .rows.map((row) => row.original.id),
  ).toEqual([2, 1]);
  act(() => grid().toolbar.onClear());
  expect(
    grid()
      .table.getRowModel()
      .rows.map((row) => row.original.id),
  ).toEqual([2, 3, 1]);
  view.unmount();
});
