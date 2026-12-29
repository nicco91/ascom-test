import { DigistatReadError } from "@ascom/patient-infrastructure-digistat";

export const PRIVATE_HEADERS = { "Cache-Control": "private, no-store" };

export function apiError(status: number) {
  return new Response(null, { status, headers: PRIVATE_HEADERS });
}

export function upstreamError(error: unknown) {
  if (error instanceof DigistatReadError) return apiError(502);
  throw error;
}
