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
  flexRender,
  createTable,
  getCoreRowModel,
} from "@tanstack/react-table";
import {
  formatBirthDate,
  hasAlarm,
  parameterCount,
} from "@/features/patients/lib/patient-display";
import { AlarmIndicator } from "./alarm-indicator";

const COLUMNS: ColumnDef<Patient>[] = [
  { header: "Family name", accessorKey: "familyName" },
  { header: "Given name", accessorKey: "givenName" },
  { header: "Sex", accessorKey: "sex" },
  {
    header: "Birth date",
    accessorKey: "birthDate",
    cell: ({ row }) => formatBirthDate(row.original.birthDate),
  },
  { header: "Parameters", id: "count", accessorFn: parameterCount },
  {
    header: "Alarm",
    id: "alarm",
    accessorFn: hasAlarm,
    cell: ({ getValue }) => <AlarmIndicator active={getValue() === true} />,
  },
];

export function PatientTable({ patients }: { patients: Patient[] }) {
  const table = createTable<Patient>({
    state: {},
    onStateChange: () => {},
    columns: COLUMNS,
    data: patients,
    getRowId: (patient) => String(patient.id),
    getCoreRowModel: getCoreRowModel(),
    renderFallbackValue: "—",
  });
  table.setOptions((options) => ({ ...options, state: table.initialState }));
  return (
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
                <TableHead scope="col" key={header.id}>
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
                  className="first:font-medium tabular-nums"
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
