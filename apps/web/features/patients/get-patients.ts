import { parsePatients } from "./patients";

export async function getPatients(signal?: AbortSignal) {
  const response = await fetch(
    new URL("/api/patients", window.location.origin),
    { signal, cache: "no-store" },
  );
  if (!response.ok)
    throw new Error(`Unable to load patients (HTTP ${response.status}).`);
  return parsePatients(await response.json());
}
