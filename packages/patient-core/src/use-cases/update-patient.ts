import type { PatientUpdateRepository } from "../repositories/patient-repository";
import { patientUpdate, type PatientUpdate } from "../models/patient-update";

export function createUpdatePatient(repository: PatientUpdateRepository) {
  return async (input: PatientUpdate, signal?: AbortSignal) => {
    const { id, changes } = patientUpdate.parse(input);
    const patients = await repository.getPatients(signal);
    const current = patients.find((patient) => patient.id === id);
    if (!current) return;
    const updated = { ...current, ...changes };
    await repository.updatePatient(updated, signal);
    return updated;
  };
}
