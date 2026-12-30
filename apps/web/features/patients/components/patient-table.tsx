import { PatientToolbar } from "./patient-toolbar";
import { matchesName } from "@/features/patients/lib/patient-filter";
import { useState } from "react";
import type { Patient } from "@ascom/patient-core";
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableCaption,
} from "@ascom/ui";
import {
  type ColumnDef,
  type SortingState,
  type ColumnFiltersState,
  flexRender,
  createTable,
  getCoreRowModel,
  getFilteredRowModel,
} from "@tanstack/react-table";
import {
  formatBirthDate,
  hasAlarm,
  parameterCount,
} from "@/features/patients/lib/patient-display";
import { AlarmIndicator } from "./alarm-indicator";

function columnAlignment(id: string) {
  return id === "birthDate" || id === "count"
    ? "text-right tabular-nums"
    : undefined;
}

const COLUMNS: ColumnDef<Patient>[] = [
  {
    header: "Family name",
    accessorKey: "familyName",
    filterFn: (row, _id, value: string) => matchesName(row.original, value),
  },
  { header: "Given name", accessorKey: "givenName" },
  {
    header: "Sex",
    accessorKey: "sex",
    cell: ({ row }) => {
      const { sex } = row.original;
      if (sex === "M") return "Male";
      if (sex === "F") return "Female";
      return sex ?? "—";
    },
  },
  {
    header: "Birth date",
    accessorKey: "birthDate",
    cell: ({ row }) => formatBirthDate(row.original.birthDate),
  },
  { header: "Parameters", id: "count", accessorFn: parameterCount },
  {
    header: "Status",
    id: "alarm",
    accessorFn: hasAlarm,
    filterFn: "equals",
    cell: ({ getValue }) => <AlarmIndicator active={getValue() === true} />,
  },
];

export function PatientTable({ patients }: { patients: Patient[] }) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const table = createTable<Patient>({
    state: {},
    onStateChange: () => {},
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    autoResetPageIndex: false,
    columns: COLUMNS,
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
  return (
    <div className="space-y-4">
      <PatientToolbar
        search={String(nameColumn?.getFilterValue() ?? "")}
        alarm={typeof alarm === "boolean" ? alarm : undefined}
        onSearch={(value) => nameColumn?.setFilterValue(value)}
        onAlarm={(value) => alarmColumn?.setFilterValue(value)}
        onClear={() => setColumnFilters([])}
      />
      <div className="overflow-hidden rounded-xl border">
        <Table
          aria-label="Patients"
          className="[&_td]:px-4 [&_td]:py-3 [&_th]:px-4"
        >
          <TableCaption className="sr-only">
            Patient demographics and parameter alarms
          </TableCaption>
          <TableHeader className="bg-muted">
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header) => (
                  <TableHead
                    scope="col"
                    className={columnAlignment(header.column.id)}
                    key={header.id}
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={columnAlignment(cell.column.id)}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
