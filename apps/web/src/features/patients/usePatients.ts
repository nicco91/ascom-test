import { useQuery } from "@tanstack/react-query";
import { getPatients } from "./getPatients";

export function usePatients() {
  return useQuery({
    queryKey: ["patients"],
    queryFn: ({ signal }) => getPatients(signal),
    retry: false,
  });
}
