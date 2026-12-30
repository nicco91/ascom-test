import {
  changedFields,
  patientChanges,
  type Patient,
} from "@ascom/patient-core";
import { z } from "zod";

const DEMOGRAPHICS = z.object({
  familyName: z.string(),
  givenName: z.string(),
  sex: z.string(),
});

export function toDraft(patient: Patient): z.infer<typeof DEMOGRAPHICS> {
  return {
    familyName: patient.familyName ?? "",
    givenName: patient.givenName ?? "",
    sex: patient.sex ?? "",
  };
}

export function draftSchema(patient: Patient) {
  return DEMOGRAPHICS.superRefine((draft, ctx) => {
    const result = patientChanges.safeParse(changedFields(patient, draft));
    if (!result.success)
      for (const issue of result.error.issues)
        ctx.addIssue({
          code: "custom",
          path: issue.path,
          message: issue.message,
        });
  });
}
