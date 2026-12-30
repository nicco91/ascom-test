import { z } from "zod";
import { parameterSchema } from "./parameter";

const patient = z.strictObject({
  id: z.int32(),
  familyName: z.string().nullish(),
  givenName: z.string().nullish(),
  sex: z.string().nullish(),
  birthDate: z.iso.datetime({ local: true, offset: true }).optional(),
  parameters: z.array(parameterSchema).nullish(),
});

export type Patient = z.infer<typeof patient>;

const list = z
  .array(patient)
  .refine((rows) => new Set(rows.map((row) => row.id)).size === rows.length);

export function validatePatients(input: unknown) {
  const result = list.safeParse(input);
  if (!result.success) throw new Error("Invalid patient list.");
  return result.data;
}

export function validatePatient(input: unknown): Patient {
  const result = patient.safeParse(input);
  if (!result.success) throw new Error("Invalid patient.");
  return result.data;
}
