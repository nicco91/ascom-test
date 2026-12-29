import { validateRequestOrigin } from "../../../shared/server/validate-request-origin";
import { readPatients } from "../../../features/patients/server/read-patients";

const headers = { "Cache-Control": "private, no-store" };

export function HEAD() {
  return new Response(null, {
    status: 405,
    headers: { ...headers, Allow: "GET" },
  });
}

export async function GET(request: Request) {
  const rejection = validateRequestOrigin(request);
  if (rejection) return rejection;
  if (new URL(request.url).search)
    return new Response(null, { status: 400, headers });

  const result = await readPatients(request.signal);
  if (result.status !== 200)
    return new Response(null, { status: result.status, headers });
  return Response.json(result.patients, { headers });
}
