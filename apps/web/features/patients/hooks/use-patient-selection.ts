import { useRef, useState } from "react";
import type { Patient } from "@ascom/patient-core";

function createTriggers() {
  const buttons = new Map<number, HTMLButtonElement>();
  function register(id: number, button: HTMLButtonElement | null) {
    if (button) buttons.set(id, button);
    else buttons.delete(id);
  }
  return {
    register,
    find: (id: number) => buttons.get(id),
  };
}

export function usePatientSelection(patients: Patient[]) {
  const [selection, select] = useState<Patient | null>(null);
  const [triggers] = useState(createTriggers);
  const tableRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const emptyRef = useRef<HTMLDivElement>(null);
  const current =
    selection && patients.find((patient) => patient.id === selection.id);
  function restoreFocus() {
    if (!selection) return;
    const target =
      triggers.find(selection.id) ??
      tableRef.current ??
      searchRef.current ??
      emptyRef.current;
    target?.focus();
  }
  return {
    selection,
    select,
    current,
    triggers,
    tableRef,
    searchRef,
    emptyRef,
    restoreFocus,
  };
}
