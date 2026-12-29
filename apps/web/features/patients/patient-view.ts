import type { Patient } from "@ascom/domain";

export function toPatientView(original: Patient) {
  return {
    ...original,
    parameters: original.parameters ?? [],
    original,
  };
}
