import { parsePatients } from "./patients";
import { api } from "../../shared/api/client";

export async function getPatients(signal?: AbortSignal) {
  const { data, response } = await api.GET("/Patient/GetList", { signal });
  if (!response.ok)
    throw new Error(`Unable to load patients (HTTP ${response.status}).`);
  return parsePatients(data);
}
