import type { Connect } from "vite";

const PATIENT_API_BASE_URL = "https://mobile.digistat.it/CandidateApi";

export function patientProxy(
  env: Record<string, string>,
): Connect.NextHandleFunction {
  return async (req, res, next) => {
    const path = req.url ?? "";
    if (!path.startsWith("/api")) return next();
    res.setHeader("Cache-Control", "no-store");
    function fail(status: number) {
      res.statusCode = status;
      res.end();
    }
    const host = req.headers.host;
    if (
      !host ||
      !/^127\.0\.0\.1(:\d+)?$/.test(host) ||
      (req.headers.origin && req.headers.origin !== `http://${host}`) ||
      (req.headers["sec-fetch-site"] &&
        req.headers["sec-fetch-site"] !== "same-origin")
    )
      return fail(403);
    if (path !== "/api/Patient/GetList") return fail(404);
    if (req.method !== "GET") return fail(405);
    const { PATIENT_API_USERNAME: user, PATIENT_API_PASSWORD: password } = env;
    if (!user || !password) return fail(503);
    try {
      const upstream = await fetch(`${PATIENT_API_BASE_URL}/Patient/GetList`, {
        headers: {
          Authorization:
            "Basic " + Buffer.from(user + ":" + password).toString("base64"),
        },
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      });
      if (upstream.status !== 200)
        return fail(upstream.ok ? 502 : upstream.status);
      const body = await upstream.text();
      res.setHeader("Content-Type", "application/json");
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.end(body);
    } catch {
      fail(502);
    }
  };
}
