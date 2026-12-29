import { readPatients } from "../../../features/patients/server/read-patients";

const headers = { "Cache-Control": "private, no-store" };

export function HEAD() {
  return new Response(null, {
    status: 405,
    headers: { ...headers, Allow: "GET" },
  });
}

export async function GET(request: Request) {
  const host = request.headers.get("host");
  const origin = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");
  if (
    !host ||
    !/^127\.0\.0\.1(:\d+)?$/.test(host) ||
    (origin && origin !== `http://${host}`) ||
    (site && site !== "same-origin")
  )
    return new Response(null, { status: 403, headers });
  if (new URL(request.url).search)
    return new Response(null, { status: 400, headers });

  const result = await readPatients(request.signal);
  if (result.status !== 200)
    return new Response(null, { status: result.status, headers });
  return Response.json(result.patients, { headers });
}
