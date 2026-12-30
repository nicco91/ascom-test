import { useState } from "react";
import { createPatientColumns } from "@/features/patients/lib/patient-columns";
import { useMediaQuery } from "@ascom/ui";
import { PatientEmptyState } from "./patient-empty-state";
import { PatientTable } from "./patient-table";

import type { Patient } from "@ascom/patient-core";
import { usePatientGrid } from "@/features/patients/hooks/use-patient-grid";
import { usePatientSelection } from "@/features/patients/hooks/use-patient-selection";
import { PatientDetailsDialog } from "./patient-details-dialog";
import { PatientCard } from "./patient-card";
import { PatientToolbar } from "./patient-toolbar";

const MOBILE_QUERY = "(width < 48rem)";
export function PatientGrid({ patients }: { patients: Patient[] }) {
  const mobile = useMediaQuery(MOBILE_QUERY);
  const {
    selection,
    select,
    current,
    triggers,
    tableRef,
    searchRef,
    emptyRef,
    restoreFocus,
  } = usePatientSelection(patients);
  const [columns] = useState(() => createPatientColumns(triggers.register));
  const { table, toolbar } = usePatientGrid(patients, columns, mobile);
  const emptyList = patients.length === 0;

  const rows = table.getRowModel().rows;

  const emptyState = <PatientEmptyState emptyList={emptyList} />;
  return (
    <div className="md:overflow-hidden md:rounded-xl md:border md:bg-card md:shadow-xs">
      {!emptyList && <PatientToolbar searchRef={searchRef} {...toolbar} />}

      {mobile ? (
        rows.length ? (
          <ul aria-label="Patients" className="space-y-3">
            {rows.map((row) => (
              <li key={row.id}>
                <PatientCard
                  patient={row.original}
                  triggerRef={(button) =>
                    triggers.register(row.original.id, button)
                  }
                  onOpen={() => select(row.original)}
                />
              </li>
            ))}
          </ul>
        ) : (
          <div
            ref={emptyRef}
            tabIndex={-1}
            className="rounded-xl border bg-card focus-visible:outline-2 focus-visible:outline-ring"
          >
            {emptyState}
          </div>
        )
      ) : (
        <PatientTable
          table={table}
          emptyState={emptyState}
          containerRef={tableRef}
          onOpen={select}
        />
      )}
      {selection && (
        <PatientDetailsDialog
          key={selection.id}
          patient={selection}
          unavailable={!current}
          parameters={current?.parameters ?? null}
          onRestoreFocus={restoreFocus}
          onClose={() => select(null)}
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
