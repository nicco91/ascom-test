import { Buffer } from "node:buffer";
import createClient from "openapi-fetch";
import type { paths } from "../../../shared/api/openapi.generated";
import { validatePatients } from "@ascom/domain";

const BASE_URL = "https://mobile.digistat.it/CandidateApi";

export async function readPatients(signal: AbortSignal) {
  const user = process.env.PATIENT_API_USERNAME;
  const password = process.env.PATIENT_API_PASSWORD;
  if (!user || !password) return { status: 503 } as const;

  const api = createClient<paths>({
    baseUrl: BASE_URL,
    headers: {
      Authorization:
        "Basic " + Buffer.from(user + ":" + password).toString("base64"),
    },
    redirect: "error",
    cache: "no-store",
  });
  try {
    const { data, response } = await api.GET("/Patient/GetList", {
      signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
    });
    if (response.status !== 200) return { status: 502 } as const;
    return { status: 200, patients: validatePatients(data) } as const;
  } catch {
    // Never propagate upstream bodies or validation errors containing patient data.
    return { status: 502 } as const;
  }
}
