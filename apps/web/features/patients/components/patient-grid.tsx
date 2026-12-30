import { SearchX, Users } from "lucide-react";
import { useMediaQuery } from "@ascom/ui";
import { PatientTable } from "./patient-table";
import { useState } from "react";
import type { Patient } from "@ascom/patient-core";
import { usePatientGrid } from "@/features/patients/hooks/use-patient-grid";
import { createPatientColumns } from "@/features/patients/lib/patient-columns";
import { PatientDetailsDialog } from "./patient-details-dialog";
import { PatientCard } from "./patient-card";
import { PatientToolbar } from "./patient-toolbar";

const MOBILE_QUERY = "(width < 48rem)";
export function PatientGrid({ patients }: { patients: Patient[] }) {
  const mobile = useMediaQuery(MOBILE_QUERY);
  const [selection, setSelection] = useState<{
    patient: Patient;
    trigger: HTMLButtonElement;
  } | null>(null);
  const selectedPatient =
    selection &&
    patients.find((patient) => patient.id === selection.patient.id);
  const [triggers] = useState(() => new Map<number, HTMLButtonElement>());
  const [columns] = useState(() =>
    createPatientColumns((id, button) => {
      if (button) triggers.set(id, button);
      else triggers.delete(id);
    }),
  );
  const { table, toolbar } = usePatientGrid(patients, columns, mobile);
  const emptyList = patients.length === 0;
  const EmptyIcon = emptyList ? Users : SearchX;
  const rows = table.getRowModel().rows;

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
      {!emptyList && <PatientToolbar {...toolbar} />}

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
        <PatientTable
          table={table}
          emptyState={emptyState}
          onOpen={(patient) => {
            const trigger = triggers.get(patient.id);
            if (trigger) setSelection({ patient, trigger });
          }}
        />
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
