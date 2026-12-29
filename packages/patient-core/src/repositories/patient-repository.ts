import type { Patient } from "../models/patient";

export interface PatientRepository {
  getPatients(signal?: AbortSignal): Promise<Patient[]>;
}

export class PatientReadError extends Error {
  constructor() {
    super("Unable to read patients.");
  }
}
