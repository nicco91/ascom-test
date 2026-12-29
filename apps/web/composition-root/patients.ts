import { createGetPatients } from "@ascom/patient-core";
import { createPatientRepository } from "@ascom/patient-infrastructure-digistat";
import { getPatientCredentials } from "@/config/server";

export function getPatientServices() {
  const credentials = getPatientCredentials();
  if (!credentials) return;
  const repository = createPatientRepository(
    credentials.username,
    credentials.password,
  );
  return { getPatients: createGetPatients(repository) };
}
