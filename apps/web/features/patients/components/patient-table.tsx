import { ArrowDown, ArrowUp, ArrowUpDown, SearchX, Users } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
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
  type Column,
  createTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
} from "@tanstack/react-table";
import {
  formatBirthDate,
  formatSex,
  patientName,
  hasAlarm,
  parameterCount,
} from "@/features/patients/lib/patient-display";
import { matchesName } from "@/features/patients/lib/patient-filter";
import { PatientDetailsDialog } from "./patient-details-dialog";
import { PatientCard } from "./patient-card";
import { PatientToolbar } from "./patient-toolbar";
import { AlarmIndicator } from "./alarm-indicator";

function columnClassName(column: Column<Patient>) {
  const className = column.columnDef.meta?.className;
  return typeof className === "function" ? className(column) : className;
}

const NAME_STYLE = "max-w-64 whitespace-normal wrap-anywhere";

const COLUMNS: ColumnDef<Patient>[] = [
  {
    header: "Family name",
    accessorKey: "familyName",
    meta: { className: NAME_STYLE },
    filterFn: (row, _id, value: string) => matchesName(row.original, value),
  },
  {
    header: "Given name",
    accessorKey: "givenName",
    meta: { className: NAME_STYLE },
  },
  {
    header: "Sex",
    accessorKey: "sex",
    cell: ({ row }) => formatSex(row.original.sex),
  },
  {
    header: "Birth date",
    id: "birthDate",
    meta: { className: "text-right tabular-nums" },
    accessorFn: (patient) => patient.birthDate?.slice(0, 10),
    sortingFn: "basic",
    sortUndefined: "last",
    cell: ({ row }) => formatBirthDate(row.original.birthDate),
  },
  {
    header: "Parameters",
    id: "count",
    meta: { className: "text-right tabular-nums" },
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

const MOBILE_QUERY = "(width < 48rem)";
function subscribeLayout(notify: () => void) {
  const media = window.matchMedia?.(MOBILE_QUERY);
  media?.addEventListener("change", notify);
  return () => media?.removeEventListener("change", notify);
}
function isMobile() {
  return window.matchMedia?.(MOBILE_QUERY).matches ?? false;
}

export function PatientTable({ patients }: { patients: Patient[] }) {
  const mobile = useSyncExternalStore(subscribeLayout, isMobile, () => false);
  const [selection, setSelection] = useState<{
    id: number;
    trigger: HTMLButtonElement;
  } | null>(null);
  const selectedPatient =
    selection && patients.find((patient) => patient.id === selection.id);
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
  const emptyList = patients.length === 0;
  const EmptyIcon = emptyList ? Users : SearchX;
  const rows = table.getRowModel().rows;
  const sort = sorting[0];
  const sortOptions = mobile
    ? table.getAllLeafColumns().flatMap((column) =>
        [false, true].map((desc) => ({
          value: column.id + (desc ? "-desc" : "-asc"),
          label: String(column.columnDef.header) + (desc ? " ↓" : " ↑"),
          id: column.id,
          desc,
        })),
      )
    : [];
  const emptyState = (
    <div
      role="status"
      className="flex md:sticky md:left-4 md:w-[calc(100cqw-2rem)] flex-col items-center gap-1 px-3 py-12 text-center"
    >
      <div className="mb-2 rounded-xl bg-muted p-3 text-muted-foreground">
        <EmptyIcon aria-hidden="true" className="size-6" />
      </div>
      <p className="font-medium">
        {emptyList ? "No patients available." : "No matching patients"}
      </p>
      <p className="text-muted-foreground">
        {emptyList
          ? "Patients will appear here when records are available."
          : "Try a different name or reset the filters."}
      </p>
    </div>
  );
  return (
    <div className="md:overflow-hidden md:rounded-xl md:border md:bg-card md:shadow-xs">
      {!emptyList && (
        <PatientToolbar
          mobileSort={
            mobile
              ? {
                  value: sort
                    ? sort.id + (sort.desc ? "-desc" : "-asc")
                    : "original",
                  options: sortOptions,
                  onChange: (value) => {
                    const match = sortOptions.find(
                      (option) => option.value === value,
                    );
                    setSorting(
                      match ? [{ id: match.id, desc: match.desc }] : [],
                    );
                  },
                }
              : undefined
          }
          search={String(nameColumn?.getFilterValue() ?? "")}
          alarm={typeof alarm === "boolean" ? alarm : undefined}
          onSearch={(value) => nameColumn?.setFilterValue(value)}
          onAlarm={(value) => alarmColumn?.setFilterValue(value)}
          onClear={() => setColumnFilters([])}
        />
      )}

      {mobile ? (
        rows.length ? (
          <ul aria-label="Patients" className="space-y-3">
            {rows.map((row) => (
              <li key={row.id}>
                <PatientCard
                  patient={row.original}
                  onOpen={(trigger) =>
                    setSelection({ id: row.original.id, trigger })
                  }
                />
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-xl border bg-card">{emptyState}</div>
        )
      ) : (
        <div className="@container overflow-hidden">
          <Table
            aria-label="Patients"
            className="[&_td]:px-5 [&_td]:py-4 [&_th]:h-11 [&_th]:px-5"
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
                        className={columnClassName(header.column)}
                        key={header.id}
                      >
                        <Button
                          type="button"
                          disabled={emptyList}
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
              {rows.length === 0 && (
                <TableRow className="hover:bg-transparent">
                  <TableCell
                    colSpan={table.getVisibleLeafColumns().length}
                    className="whitespace-normal"
                  >
                    {emptyState}
                  </TableCell>
                </TableRow>
              )}
              {rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="cursor-pointer focus-within:bg-muted"
                  onClick={(event) => {
                    const trigger = event.currentTarget.querySelector("button");
                    if (trigger) setSelection({ id: row.original.id, trigger });
                  }}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={columnClassName(cell.column)}
                    >
                      {cell.column.id === "familyName" ? (
                        <button
                          type="button"
                          aria-haspopup="dialog"
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              if (!event.repeat) event.currentTarget.click();
                            }
                          }}
                          className="min-h-6 max-w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                          aria-label={`View details for ${patientName(row.original)}`}
                        >
                          {row.original.familyName || "—"}
                        </button>
                      ) : (
                        flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {selection && selectedPatient && (
        <PatientDetailsDialog
          key={selection.id}
          patient={selectedPatient}
          trigger={selection.trigger}
          onClose={() => setSelection(null)}
        />
      )}
      {rows.length > 0 && (
        <p
          role="status"
          className="pt-4 text-right text-sm text-muted-foreground tabular-nums md:border-t md:px-5 md:py-4"
        >
          {rows.length} of {patients.length}{" "}
          {patients.length === 1 ? "patient" : "patients"}
        </p>
      )}
    </div>
  );
}
