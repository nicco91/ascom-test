import { Buffer } from "node:buffer";
import createClient from "openapi-fetch";
import type { paths } from "./generated/openapi.generated";

export interface DigistatConfig {
  readonly username: string;
  readonly password: string;
}

export function createDigistatClient({ username, password }: DigistatConfig) {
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
