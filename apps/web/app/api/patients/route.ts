import { patientUpdate } from "@ascom/patient-core";
import { getPatientServices } from "@/composition-root/patients";
import {
  apiError,
  PRIVATE_HEADERS,
  upstreamError,
} from "@/app/api/_lib/api-response";

export function HEAD() {
  return new Response(null, {
    status: 405,
    headers: { ...PRIVATE_HEADERS, Allow: "GET, POST" },
  });
}

export async function GET(request: Request) {
  if (new URL(request.url).search) return apiError(400);

  const services = getPatientServices();
  if (!services) return apiError(503);
  try {
    const patients = await services.getPatients(request.signal);
    return Response.json(patients, { headers: PRIVATE_HEADERS });
  } catch (error) {
    return upstreamError(error);
  }
}

export async function POST(request: Request) {
  if (new URL(request.url).search) return apiError(400);
  if (
    request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !==
    "application/json"
  )
    return apiError(415);
  const input = patientUpdate.safeParse(await request.json().catch(() => null));
  if (!input.success) return apiError(400);
  const services = getPatientServices();
  if (!services) return apiError(503);
  try {
    const updated = await services.updatePatient(input.data, request.signal);
    if (!updated) return apiError(404);
    return Response.json(updated, { headers: PRIVATE_HEADERS });
  } catch (error) {
    return upstreamError(error);
  }
}
