import type { Patient } from "@ascom/patient-core";

const BIRTH_DATE = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "UTC",
});

export function formatBirthDate(value: Patient["birthDate"]) {
  return value ? BIRTH_DATE.format(new Date(value.slice(0, 10))) : "—";
}

export function parameterCount(patient: Patient) {
  return patient.parameters?.length ?? 0;
}

export function hasAlarm(patient: Patient) {
  return patient.parameters?.some((parameter) => parameter.alarm) ?? false;
}
