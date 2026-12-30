import { ChevronRight } from "lucide-react";
import { Button } from "@ascom/ui";
import type { Patient } from "@ascom/patient-core";
import type { ColumnDef } from "@tanstack/react-table";
import { AlarmIndicator } from "@/features/patients/components/alarm-indicator";
import {
  formatBirthDate,
  formatSex,
  patientName,
  hasAlarm,
  parameterCount,
} from "./patient-display";
import { matchesName } from "./patient-filter";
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

export function createPatientColumns(
  register: (id: number, button: HTMLButtonElement | null) => void,
): ColumnDef<Patient>[] {
  return [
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
          ref={(button) => register(row.original.id, button)}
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
  ];
}
