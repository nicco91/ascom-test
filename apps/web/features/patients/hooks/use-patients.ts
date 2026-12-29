import { validatePatients } from "@ascom/patient-core";
import { useQuery } from "@tanstack/react-query";

export function usePatients() {
  return useQuery({
    queryKey: ["patients"],
    queryFn: async ({ signal }) => {
      const response = await fetch(
        new URL("/api/patients", window.location.origin),
        {
          signal,
          cache: "no-store",
        },
      );
      if (!response.ok) {
        throw new Error(`Unable to load patients (HTTP ${response.status}).`);
      }
      return validatePatients(await response.json());
    },
    retry: false,
  });
}
