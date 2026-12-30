import type { Patient } from "@ascom/patient-core";

export function matchesName(patient: Patient, search: string) {
  const name = [patient.givenName, patient.familyName].join(" ").toLowerCase();
  return search
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .every((word) => name.includes(word));
}
