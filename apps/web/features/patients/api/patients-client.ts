import { validatePatients } from "@ascom/patient-core";

export const patientsClient = {
  async getAll(signal?: AbortSignal) {
    const response = await fetch(
      new URL("/api/patients", window.location.origin),
      { signal, cache: "no-store" },
    );
    if (!response.ok) {
      throw new Error(`Unable to load patients (HTTP ${response.status}).`);
    }
    return validatePatients(await response.json());
  },
};
