import { z } from "zod";
import type { Patient } from "./patient";

export const EDITABLE_FIELDS = ["familyName", "givenName", "sex"] as const;

const name = z
  .string()
  .refine((value) => value.trim().length > 0, "Enter a name.");
export const patientChanges = z.strictObject({
  familyName: name.optional(),
  givenName: name.optional(),
  sex: z.enum(["M", "F"]).optional(),
});
export const patientUpdate = z.strictObject({
  id: z.int32(),
  changes: patientChanges.refine((changes) =>
    Object.values(changes).some((value) => value !== undefined),
  ),
});
export type PatientUpdate = z.infer<typeof patientUpdate>;

export function changedFields(
  original: Patient,
  draft: { familyName: string; givenName: string; sex: string },
) {
  const changes: Partial<typeof draft> = {};
  for (const key of EDITABLE_FIELDS) {
    if (draft[key] !== (original[key] ?? "")) changes[key] = draft[key];
  }
  return changes;
}
