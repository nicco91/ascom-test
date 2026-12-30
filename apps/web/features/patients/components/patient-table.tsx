import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useState } from "react";
import type { Patient } from "@ascom/patient-core";
import {
  Button,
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
  getSortedRowModel,
  getFilteredRowModel,
} from "@tanstack/react-table";
import {
  formatBirthDate,
  hasAlarm,
  parameterCount,
} from "@/features/patients/lib/patient-display";
import { matchesName } from "@/features/patients/lib/patient-filter";
import { PatientToolbar } from "./patient-toolbar";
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
    id: "birthDate",
    accessorFn: (patient) => patient.birthDate?.slice(0, 10),
    sortingFn: "basic",
    sortUndefined: "last",
    cell: ({ row }) => formatBirthDate(row.original.birthDate),
  },
  {
    header: "Parameters",
    id: "count",
    sortingFn: "basic",
    accessorFn: parameterCount,
  },
  {
    header: "Status",
    id: "alarm",
    sortingFn: "basic",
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
    getSortedRowModel: getSortedRowModel(),
    enableMultiSort: false,
    sortDescFirst: false,
    defaultColumn: { sortingFn: "text" },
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
  const rows = table.getRowModel().rows;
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
                {group.headers.map((header) => {
                  const direction = header.column.getIsSorted();
                  const Icon =
                    direction === "asc"
                      ? ArrowUp
                      : direction === "desc"
                        ? ArrowDown
                        : ArrowUpDown;
                  return (
                    <TableHead
                      scope="col"
                      aria-sort={
                        direction === "asc"
                          ? "ascending"
                          : direction === "desc"
                            ? "descending"
                            : undefined
                      }
                      className={columnAlignment(header.column.id)}
                      key={header.id}
                    >
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="-mx-2"
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                        <Icon
                          aria-hidden="true"
                          className="size-3.5 text-muted-foreground"
                        />
                      </Button>
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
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
      <p
        role="status"
        className="text-right text-sm text-muted-foreground tabular-nums"
      >
        {rows.length === 0
          ? "No matching patients"
          : `${rows.length} of ${patients.length} ${patients.length === 1 ? "patient" : "patients"}`}
      </p>
    </div>
  );
}
