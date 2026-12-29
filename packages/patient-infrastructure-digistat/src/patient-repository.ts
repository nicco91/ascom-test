import { PatientReadError, type PatientRepository } from "@ascom/patient-core";
import { createDigistatClient, type DigistatConfig } from "./client";
import { mapPatients } from "./patient-mapper";

export function createPatientRepository(
  config: DigistatConfig,
): PatientRepository {
  const api = createDigistatClient(config);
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
        throw new PatientReadError();
      }
      throw new PatientReadError();
    },
  };
}
