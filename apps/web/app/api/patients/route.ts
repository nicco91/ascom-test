import { getPatientServices } from "@/composition-root/patients";
import {
  apiError,
  PRIVATE_HEADERS,
  upstreamError,
} from "@/app/api/_lib/api-response";
import { validateRequestOrigin } from "@/security/validate-request-origin";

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

  const services = getPatientServices();
  if (!services) return apiError(503);
  try {
    const patients = await services.getPatients(request.signal);
    return Response.json(patients, { headers: PRIVATE_HEADERS });
  } catch (error) {
    return upstreamError(error);
  }
}
