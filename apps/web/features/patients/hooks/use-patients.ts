import { useQuery } from "@tanstack/react-query";
import { getPatients } from "@/features/patients/api/get-patients";

export const PATIENTS_KEY = ["patients"] as const;
export function usePatients() {
  return useQuery({
    queryKey: PATIENTS_KEY,
    queryFn: ({ signal }) => getPatients(signal),
    retry: false,
  });
}
