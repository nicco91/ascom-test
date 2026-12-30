import { validatePatient, type PatientUpdate } from "@ascom/patient-core";
import { requestJson } from "@/lib/http/http-client";
import { HttpError } from "@/lib/http/http-error";

export async function updatePatient({ id, changes }: PatientUpdate) {
  const patient = await requestJson(`patients/${id}`, validatePatient, {
    method: "PATCH",
    json: changes,
  });
  if (patient.id !== id) throw new HttpError("invalid-response");
  return patient;
}
