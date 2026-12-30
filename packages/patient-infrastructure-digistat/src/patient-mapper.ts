import { validatePatients } from "@ascom/patient-core";
import type { components } from "./generated/openapi.generated";

// GetList omits a response schema. The validated fields already match the wire format.
export function mapPatients(input: unknown) {
  return validatePatients(input) satisfies components["schemas"]["Patient"][];
}
