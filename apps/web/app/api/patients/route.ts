import { getPatientRepository } from "../../../features/patients/server/patient-repository";
import {
  apiError,
  PRIVATE_HEADERS,
  upstreamError,
} from "../../../shared/server/api-response";
import { validateRequestOrigin } from "../../../shared/server/validate-request-origin";

export function HEAD() {
  return new Response(null, {
    status: 405,
    headers: { ...PRIVATE_HEADERS, Allow: "GET" },
  });
}

export async function GET(request: Request) {
  const rejection = validateRequestOrigin(request);
  if (rejection) return rejection;
  if (new URL(request.url).search) return apiError(400);

  const repository = getPatientRepository();
  if (!repository) return apiError(503);
  try {
    const patients = await repository.getPatients(request.signal);
    return Response.json(patients, { headers: PRIVATE_HEADERS });
  } catch (error) {
    return upstreamError(error);
  }
}
