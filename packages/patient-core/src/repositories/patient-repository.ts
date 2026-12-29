import type { Patient } from "../models/patient";

export interface PatientRepository {
  getPatients(signal?: AbortSignal): Promise<Patient[]>;
}
