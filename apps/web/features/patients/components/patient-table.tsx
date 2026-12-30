import {
  ChevronRight,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  SearchX,
  Users,
} from "lucide-react";
import { useRef, useState, useSyncExternalStore } from "react";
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

const DATA_COLUMNS: ColumnDef<Patient>[] = [
  {
    header: "Family name",
    accessorKey: "familyName",
    cell: ({ row }) => row.original.familyName || "—",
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
    patient: Patient;
    trigger: HTMLButtonElement;
  } | null>(null);
  const selectedPatient =
    selection &&
    patients.find((patient) => patient.id === selection.patient.id);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const triggers = useRef(new Map<number, HTMLButtonElement>());
  const [columns] = useState<ColumnDef<Patient>[]>(() => [
    ...DATA_COLUMNS,
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      enableSorting: false,
      meta: { className: "w-px" },
      cell: ({ row }) => (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="-my-2 -mx-2"
          aria-haspopup="dialog"
          aria-label={`View details for ${patientName(row.original)}`}
          ref={(button) => {
            if (button) triggers.current.set(row.original.id, button);
            else triggers.current.delete(row.original.id);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              if (!event.repeat) event.currentTarget.click();
            }
          }}
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      ),
    },
  ]);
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
  const emptyList = patients.length === 0;
  const EmptyIcon = emptyList ? Users : SearchX;
  const rows = table.getRowModel().rows;
  const sort = sorting[0];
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
                  value: sort?.id ?? "original",
                  descending: sort?.desc ?? false,
                  options: table
                    .getAllLeafColumns()
                    .filter((column) => column.getCanSort())
                    .map((column) => ({
                      value: column.id,
                      label: String(column.columnDef.header),
                    })),
                  onChange: (id, desc) =>
                    setSorting(id === "original" ? [] : [{ id, desc }]),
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
                    setSelection({ patient: row.original, trigger })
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
                    const label = flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    );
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
                        {header.column.getCanSort() ? (
                          <Button
                            type="button"
                            disabled={emptyList}
                            size="sm"
                            variant="ghost"
                            className="-mx-2"
                            onClick={header.column.getToggleSortingHandler()}
                          >
                            {label}
                            <Icon
                              aria-hidden="true"
                              className="size-3.5 text-muted-foreground"
                            />
                          </Button>
                        ) : (
                          label
                        )}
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
                  onClick={() => {
                    const trigger = triggers.current.get(row.original.id);
                    if (trigger)
                      setSelection({ patient: row.original, trigger });
                  }}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={columnClassName(cell.column)}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {selection && (
        <PatientDetailsDialog
          key={selection.patient.id}
          patient={selection.patient}
          unavailable={!selectedPatient}
          parameters={selectedPatient?.parameters ?? null}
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
