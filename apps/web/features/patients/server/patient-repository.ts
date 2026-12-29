import { createPatientRepository } from "@ascom/digistat";
import type { PatientRepository } from "@ascom/domain";

export function getPatientRepository(): PatientRepository | undefined {
  const username = process.env.PATIENT_API_USERNAME;
  const password = process.env.PATIENT_API_PASSWORD;
  if (username && password) return createPatientRepository(username, password);
}
