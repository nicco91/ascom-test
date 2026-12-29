import { validatePatients } from "@ascom/domain";
import { toPatientView } from "./patient-view";

export async function getPatients(signal?: AbortSignal) {
  const response = await fetch(
    new URL("/api/patients", window.location.origin),
    { signal, cache: "no-store" },
  );
  if (!response.ok)
    throw new Error(`Unable to load patients (HTTP ${response.status}).`);
  return validatePatients(await response.json()).map(toPatientView);
}
