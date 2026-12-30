import { useQuery } from "@tanstack/react-query";
import { patientsClient } from "@/features/patients/api/patients-client";

export const PATIENTS_KEY = ["patients"] as const;
export function usePatients() {
  return useQuery({
    queryKey: PATIENTS_KEY,
    queryFn: ({ signal }) => patientsClient.getAll(signal),
    retry: false,
  });
}
