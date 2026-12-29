import { createPatientRepository } from "@ascom/patient-infrastructure-digistat";
import type { PatientRepository } from "@ascom/patient-core";

export function getPatientRepository(): PatientRepository | undefined {
  const username = process.env.PATIENT_API_USERNAME;
  const password = process.env.PATIENT_API_PASSWORD;
  if (username && password) return createPatientRepository(username, password);
}
