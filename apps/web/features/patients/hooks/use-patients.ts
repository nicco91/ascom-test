import { useQuery } from "@tanstack/react-query";
import { getPatients } from "@/features/patients/api/get-patients";

export function usePatients() {
  return useQuery({
    queryKey: ["patients"],
    queryFn: ({ signal }) => getPatients(signal),
    retry: false,
  });
}
