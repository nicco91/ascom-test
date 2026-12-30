import type { PatientRepository } from "../repositories/patient-repository";
import {
  EDITABLE_FIELDS,
  patientUpdate,
  type PatientUpdate,
} from "../models/patient-update";

export function createUpdatePatient(repository: PatientRepository) {
  return async (input: PatientUpdate, signal?: AbortSignal) => {
    const { id, changes } = patientUpdate.parse(input);
    const patients = await repository.getPatients(signal);
    const current = patients.find((patient) => patient.id === id);
    if (!current) return;
    const updated = { ...current };
    for (const key of EDITABLE_FIELDS) {
      if (changes[key] !== undefined) updated[key] = changes[key];
    }
    await repository.updatePatient(updated, signal);
    return updated;
  };
}
