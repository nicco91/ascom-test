import { createPatientRepository, DigistatReadError } from "@ascom/digistat";

export async function readPatients(signal: AbortSignal) {
  const user = process.env.PATIENT_API_USERNAME;
  const password = process.env.PATIENT_API_PASSWORD;
  if (!user || !password) return { status: 503 } as const;

  const repository = createPatientRepository(user, password);
  try {
    return {
      status: 200,
      patients: await repository.getPatients(signal),
    } as const;
  } catch (error) {
    if (error instanceof DigistatReadError) return { status: 502 } as const;
    throw error;
  }
}
