type HttpErrorCode =
  | "invalid-request"
  | "forbidden"
  | "not-found"
  | "service-unavailable"
  | "upstream"
  | "network"
  | "invalid-response"
  | "unexpected-status";

export class HttpError extends Error {
  constructor(
    readonly code: HttpErrorCode,
    readonly status?: number,
  ) {
    super(status === undefined ? code : `${code} (HTTP ${status})`);
  }
}

export function classifyStatus(status: number): HttpErrorCode {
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
      return "service-unavailable";
    default:
      return "unexpected-status";
  }
}
