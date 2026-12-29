import type { Patient } from "./patient";

export interface PatientRepository {
  getPatients(signal?: AbortSignal): Promise<Patient[]>;
}
