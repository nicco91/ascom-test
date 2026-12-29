import { validatePatients } from "@ascom/domain";

export function parsePatients(input: unknown) {
  return validatePatients(input).map((original) => ({
    ...original,
    parameters: original.parameters ?? [],
    original,
  }));
}
