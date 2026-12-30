import {
  validatePatient,
  validatePatients,
  type PatientUpdate,
} from "@ascom/patient-core";

type PatientApiErrorCode =
  | "invalid-request"
  | "forbidden"
  | "not-found"
  | "configuration"
  | "upstream"
  | "network"
  | "invalid-response"
  | "unexpected-status";

export class PatientApiError extends Error {
  constructor(
    readonly code: PatientApiErrorCode,
    readonly status?: number,
  ) {
    super(status === undefined ? code : `${code} (HTTP ${status})`);
  }
}

function classifyStatus(status: number): PatientApiErrorCode {
  switch (status) {
    case 400:
    case 415:
      return "invalid-request";
    case 403:
      return "forbidden";
    case 404:
      return "not-found";
    case 502:
      return "upstream";
    case 503:
      return "configuration";
    default:
      return "unexpected-status";
  }
}

async function request<T>(
  path: string,
  options: RequestInit,
  validate: (input: unknown) => T,
) {
  let response: Response;
  try {
    response = await fetch(new URL(path, window.location.origin), {
      ...options,
      cache: "no-store",
      redirect: "error",
    });
  } catch (error) {
    if (options.signal?.aborted) throw error;
    throw new PatientApiError("network");
  }
  if (response.status !== 200)
    throw new PatientApiError(classifyStatus(response.status), response.status);

  let body: unknown;
  try {
    body = await response.json();
  } catch (error) {
    if (options.signal?.aborted) throw error;
    throw new PatientApiError(
      error instanceof SyntaxError ? "invalid-response" : "network",
    );
  }
  try {
    return validate(body);
  } catch {
    throw new PatientApiError("invalid-response");
  }
}

export const patientsClient = {
  async update(input: PatientUpdate) {
    const patient = await request(
      `/api/patients/${input.id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input.changes),
      },
      validatePatient,
    );
    if (patient.id !== input.id) throw new PatientApiError("invalid-response");
    return patient;
  },
  getAll(signal?: AbortSignal) {
    return request("/api/patients", { signal }, validatePatients);
  },
};
