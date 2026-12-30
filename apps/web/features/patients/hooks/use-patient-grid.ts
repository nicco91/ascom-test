import { useState } from "react";
import type { Patient } from "@ascom/patient-core";
import {
  type ColumnDef,
  type SortingState,
  type ColumnFiltersState,
  createTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
} from "@tanstack/react-table";

export function usePatientGrid(
  patients: Patient[],
  columns: ColumnDef<Patient>[],
  mobile: boolean,
) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const table = createTable<Patient>({
    state: {},
    onStateChange: () => {},
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getSortedRowModel: getSortedRowModel(),
    enableMultiSort: false,
    sortDescFirst: false,
    defaultColumn: { sortingFn: "text" },
    autoResetPageIndex: false,
    columns,
    data: patients,
    getRowId: (patient) => String(patient.id),
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    renderFallbackValue: "—",
  });
  table.setOptions((options) => ({
    ...options,
    state: { ...table.initialState, sorting, columnFilters },
  }));
  const nameColumn = table.getColumn("familyName");
  const alarmColumn = table.getColumn("alarm");
  const alarm = alarmColumn?.getFilterValue();
  const sort = sorting[0];
  const toolbar = {
    mobileSort: mobile
      ? {
          value: sort?.id ?? "original",
          descending: sort?.desc ?? false,
          options: table
            .getAllLeafColumns()
            .filter((column) => column.getCanSort())
            .map((column) => ({
              value: column.id,
              label: String(column.columnDef.header),
            })),
          onChange: (id: string, desc: boolean) =>
            setSorting(id === "original" ? [] : [{ id, desc }]),
        }
      : undefined,
    search: String(nameColumn?.getFilterValue() ?? ""),
    alarm: typeof alarm === "boolean" ? alarm : undefined,
    onSearch: (value: string) => nameColumn?.setFilterValue(value),
    onAlarm: (value: boolean | undefined) => alarmColumn?.setFilterValue(value),
    onClear: () => setColumnFilters([]),
  };
  return { table, toolbar };
}
