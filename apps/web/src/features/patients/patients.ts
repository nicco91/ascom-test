import { z } from "zod";
import type { components } from "../../shared/api/openapi.generated";

const parameter = z.strictObject({
  id: z.int32().optional(),
  name: z.string().nullish(),
  value: z.number().optional(),
  alarm: z.boolean().optional(),
});
const patient = z.strictObject({
  id: z.int32(),
  familyName: z.string().nullish(),
  givenName: z.string().nullish(),
  sex: z.string().nullish(),
  birthDate: z.iso.datetime({ local: true, offset: true }).optional(),
  parameters: z.array(parameter).nullish(),
}) satisfies z.ZodType<components["schemas"]["Patient"]>;

const list = z
  .array(patient)
  .refine((rows) => new Set(rows.map((row) => row.id)).size === rows.length);

export function validatePatients(input: unknown) {
  const result = list.safeParse(input);
  if (!result.success) throw new Error("Invalid patient list.");
  return result.data;
}

export function parsePatients(input: unknown) {
  return validatePatients(input).map((original) => ({
    ...original,
    parameters: original.parameters ?? [],
    original,
  }));
}
