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

export function hasAlarm(patient: Pick<Patient, "parameters">) {
  return patient.parameters?.some((parameter) => parameter.alarm) ?? false;
}

export function formatSex(sex: Patient["sex"]) {
  if (sex === "M") return "Male";
  if (sex === "F") return "Female";
  return sex || "—";
}
export function patientName(patient: Patient) {
  return (
    [patient.givenName, patient.familyName].filter(Boolean).join(" ").trim() ||
    "Patient " + patient.id
  );
}
