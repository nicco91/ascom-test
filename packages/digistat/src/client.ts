import { Buffer } from "node:buffer";
import createClient from "openapi-fetch";
import type { paths } from "./generated/openapi.generated";

export function createDigistatClient(username: string, password: string) {
  return createClient<paths>({
    baseUrl: "https://mobile.digistat.it/CandidateApi",
    headers: {
      Authorization:
        "Basic " + Buffer.from(username + ":" + password).toString("base64"),
    },
    redirect: "error",
    cache: "no-store",
  });
}
