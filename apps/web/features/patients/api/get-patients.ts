import { validatePatients } from "@ascom/patient-core";
import { requestJson } from "@/lib/http/http-client";

export function getPatients(signal?: AbortSignal) {
  return requestJson("patients", validatePatients, { method: "GET", signal });
}
