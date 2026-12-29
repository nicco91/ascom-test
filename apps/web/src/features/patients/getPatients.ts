import { api } from "../../shared/api/client";

export async function getPatients(signal?: AbortSignal): Promise<unknown> {
  const { data, response } = await api.GET("/Patient/GetList", { signal });
  if (!response.ok)
    throw new Error(`Unable to load patients (HTTP ${response.status}).`);
  return data;
}
