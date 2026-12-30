import {
  changedFields,
  patientChanges,
  type Patient,
} from "@ascom/patient-core";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const DEMOGRAPHICS = z.object({
  familyName: z.string(),
  givenName: z.string(),
  sex: z.string(),
});

export function useDemographicsForm(patient: Patient) {
  return useForm({
    mode: "onChange",
    resolver: zodResolver(
      DEMOGRAPHICS.superRefine((draft, ctx) => {
        const result = patientChanges.safeParse(changedFields(patient, draft));
        if (!result.success)
          for (const issue of result.error.issues)
            ctx.addIssue({
              code: "custom",
              path: issue.path,
              message: issue.message,
            });
      }),
    ),
    defaultValues: {
      familyName: patient.familyName ?? "",
      givenName: patient.givenName ?? "",
      sex: patient.sex ?? "",
    },
  });
}
