import {
  PatientReadError,
  PatientUpdateError,
  type PatientUpdateRepository,
} from "@ascom/patient-core";
import { createDigistatClient, type DigistatConfig } from "./client";
import { mapPatients } from "./patient-mapper";

function requestSignal(signal?: AbortSignal) {
  const timeout = AbortSignal.timeout(15000);
  return signal ? AbortSignal.any([signal, timeout]) : timeout;
}

export function createPatientRepository(
  config: DigistatConfig,
): PatientUpdateRepository {
  const api = createDigistatClient(config);
  return {
    async getPatients(signal) {
      try {
        const { data, response } = await api.GET("/Patient/GetList", {
          signal: requestSignal(signal),
        });
        if (response.status === 200) return mapPatients(data);
      } catch {
        // Upstream errors and validation details can contain patient data.
        throw new PatientReadError();
      }
      throw new PatientReadError();
    },
    async updatePatient(patient, signal) {
      try {
        const { response } = await api.POST("/Patient/Update", {
          body: patient,
          parseAs: "text",
          signal: requestSignal(signal),
        });
        if (response.status === 200) return;
      } catch {
        throw new PatientUpdateError();
      }
      throw new PatientUpdateError();
    },
  };
}
