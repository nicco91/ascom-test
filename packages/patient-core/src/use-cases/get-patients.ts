import type { PatientRepository } from "../repositories/patient-repository";

export function createGetPatients(
  repository: Pick<PatientRepository, "getPatients">,
) {
  return (signal?: AbortSignal) => repository.getPatients(signal);
}
