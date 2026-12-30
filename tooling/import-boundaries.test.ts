// @vitest-environment node
import { ESLint } from "eslint";
import { expect, test } from "vitest";

const eslint = new ESLint();
const UI = "packages/ui/src/index.ts";
const CORE = "packages/patient-core/src/index.ts";
const ADAPTER = "packages/patient-infrastructure-digistat/src/index.ts";
const WEB = "apps/web/features/patients/api/get-patients.ts";
const ROOT = "apps/web/composition-root/patients.ts";

async function violations(filePath: string, source: string) {
  const [result] = await eslint.lintText(source, { filePath });
  expect(result?.fatalErrorCount).toBe(0);
  return result?.messages.filter(
    (message) => message.ruleId === "workspace/import-boundaries",
  );
}

test.each([
  [UI, 'import "@ascom/patient-core"'],
  [UI, 'export * from "@ascom/patient-infrastructure-digistat"'],
  [UI, 'import "../../../apps/web/app/page"'],
  [CORE, 'import "react/jsx-runtime"'],
  [CORE, 'import "node:buffer"'],
  [CORE, 'import "openapi-fetch"'],
  [CORE, 'import "@ascom/ui"'],
  [ADAPTER, 'import "next/server"'],
  [ADAPTER, 'import "react"'],
  [ADAPTER, 'import "@ascom/ui/lib/utils"'],
  [ADAPTER, 'import "../../patient-core/src/models/patient"'],
  [ROOT, 'import "@ascom/patient-infrastructure-digistat/src/client"'],
  [WEB, 'export type {Patient} from "@ascom/patient-core/src/models/patient"'],
  [WEB, 'import("@ascom/patient-infrastructure-digistat")'],
  [WEB, 'import "../../../../../packages/ui/src/index"'],
  [WEB, 'import "@/../../packages/patient-core/src"'],
] as const)("rejects %s using %s", async (file, source) => {
  expect(await violations(file, source)).toHaveLength(1);
});

test.each([
  [UI, 'import "./lib/utils"'],
  [CORE, 'import "zod"'],
  [ADAPTER, 'import "@ascom/patient-core"'],
  [ADAPTER, 'import "node:buffer"'],
  [ROOT, 'import "@ascom/patient-infrastructure-digistat"'],
  [WEB, 'import "@ascom/ui/lib/utils"'],
  ["apps/showcase/.storybook/preview.ts", 'import "@ascom/ui/styles.css"'],
] as const)("allows %s using %s", async (file, source) => {
  expect(await violations(file, source)).toEqual([]);
});
