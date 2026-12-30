import { z } from "zod";

export const parameterSchema = z.strictObject({
  id: z.int32().optional(),
  name: z.string().nullish(),
  value: z.number().optional(),
  alarm: z.boolean().optional(),
});
export type Parameter = z.infer<typeof parameterSchema>;
