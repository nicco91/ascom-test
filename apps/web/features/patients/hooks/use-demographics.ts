import type { Patient } from "@ascom/patient-core";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const DEMOGRAPHICS = z.object({
  familyName: z.string(),
  givenName: z.string(),
  sex: z.string(),
});

export function useDemographics(patient: Patient) {
  return useForm({
    resolver: zodResolver(DEMOGRAPHICS),
    defaultValues: {
      familyName: patient.familyName ?? "",
      givenName: patient.givenName ?? "",
      sex: patient.sex ?? "",
    },
  });
}
