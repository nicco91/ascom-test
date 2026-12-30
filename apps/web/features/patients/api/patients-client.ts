import {
  validatePatient,
  validatePatients,
  type PatientUpdate,
} from "@ascom/patient-core";

export class PatientConfigurationError extends Error {
  constructor() {
    super("Unable to load patients (HTTP 503).");
  }
}

export const patientsClient = {
  async update(input: PatientUpdate) {
    const response = await fetch(
      new URL(`/api/patients/${input.id}`, window.location.origin),
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input.changes),
        cache: "no-store",
        redirect: "error",
      },
    );
    if (response.status !== 200) throw new Error("Unable to save changes.");
    const patient = validatePatient(await response.json());
    if (patient.id !== input.id)
      throw new Error("Unexpected patient response.");
    return patient;
  },
  async getAll(signal?: AbortSignal) {
    const response = await fetch(
      new URL("/api/patients", window.location.origin),
      { signal, cache: "no-store", redirect: "error" },
    );
    if (response.status === 503) throw new PatientConfigurationError();
    if (response.status !== 200) {
      throw new Error(`Unable to load patients (HTTP ${response.status}).`);
    }
    return validatePatients(await response.json());
  },
};
