import type { PatientRepository } from "@ascom/patient-core";
import { createDigistatClient } from "./client";
import { mapPatients } from "./patient-mapper";

export class DigistatReadError extends Error {
  constructor() {
    super("Unable to read patients from Digistat.");
  }
}

export function createPatientRepository(
  username: string,
  password: string,
): PatientRepository {
  const api = createDigistatClient(username, password);
  return {
    async getPatients(signal) {
      const timeout = AbortSignal.timeout(15000);
      try {
        const { data, response } = await api.GET("/Patient/GetList", {
          signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
        });
        if (response.status === 200) return mapPatients(data);
      } catch {
        // Upstream errors and validation details can contain patient data.
        throw new DigistatReadError();
      }
      throw new DigistatReadError();
    },
  };
}
