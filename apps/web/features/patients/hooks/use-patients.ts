import { useQuery } from "@tanstack/react-query";
import { patientsClient } from "@/features/patients/api/patients-client";

export function usePatients() {
  return useQuery({
    queryKey: ["patients"],
    queryFn: ({ signal }) => patientsClient.getAll(signal),
    retry: false,
  });
}
