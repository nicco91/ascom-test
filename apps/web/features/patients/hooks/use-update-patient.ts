import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Patient } from "@ascom/patient-core";
import { patientsClient } from "@/features/patients/api/patients-client";
import { PATIENTS_KEY } from "./use-patients";

export function useUpdatePatient() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: patientsClient.update,
    retry: false,
    networkMode: "always",
    onSuccess: async (patient) => {
      await client.cancelQueries({ queryKey: PATIENTS_KEY });
      client.setQueryData<Patient[]>(PATIENTS_KEY, (patients) =>
        patients?.map((row) => (row.id === patient.id ? patient : row)),
      );
      void client.invalidateQueries({ queryKey: PATIENTS_KEY });
    },
  });
}
