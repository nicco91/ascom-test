import type { Patient } from "../models/patient";

export interface PatientRepository {
  getPatients(signal?: AbortSignal): Promise<Patient[]>;
  updatePatient(patient: Patient, signal?: AbortSignal): Promise<void>;
}

export class PatientReadError extends Error {
  constructor() {
    super("Unable to read patients.");
  }
}

export class PatientUpdateError extends Error {
  constructor() {
    super("Unable to update patient.");
  }
}
