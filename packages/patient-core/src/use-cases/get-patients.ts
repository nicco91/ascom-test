import type { PatientRepository } from "../repositories/patient-repository";

export function createGetPatients(repository: PatientRepository) {
  return (signal?: AbortSignal) => repository.getPatients(signal);
}
