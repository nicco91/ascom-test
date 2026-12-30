import ky from "ky";
import { classifyStatus, HttpError } from "./http-error";

const api = ky.create({
  mode: "same-origin",
  cache: "no-store",
  redirect: "error",
  retry: 0,
  timeout: false,
  throwHttpErrors: false,
});

export async function requestJson<T>(
  path: string,
  validate: (body: unknown) => T,
  options:
    | { method: "GET"; signal?: AbortSignal }
    | { method: "PATCH"; json: unknown },
): Promise<T> {
  let body: unknown;
  try {
    const response = await api(
      new URL(`/api/${path}`, window.location.origin),
      options,
    );
    if (response.status !== 200)
      throw new HttpError(classifyStatus(response.status), response.status);
    body = await response.json();
  } catch (error) {
    if (options.method === "GET") options.signal?.throwIfAborted();
    if (error instanceof HttpError) throw error;
    throw new HttpError(
      error instanceof SyntaxError ? "invalid-response" : "network",
    );
  }
  try {
    return validate(body);
  } catch {
    throw new HttpError("invalid-response");
  }
}
