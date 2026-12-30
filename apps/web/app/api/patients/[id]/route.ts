import { patientUpdate } from "@ascom/patient-core";
import { getPatientServices } from "@/composition-root/patients";
import {
  apiError,
  PRIVATE_HEADERS,
  upstreamError,
} from "@/app/api/_lib/api-response";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (new URL(request.url).search) return apiError(400);
  if (
    request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !==
    "application/json"
  )
    return apiError(415);
  const { id } = await params;
  if (!/^(?:0|-?[1-9]\d*)$/.test(id)) return apiError(400);
  const changes: unknown = await request.json().catch(() => null);
  const input = patientUpdate.safeParse({ id: Number(id), changes });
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
