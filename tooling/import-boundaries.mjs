import { readFileSync } from "node:fs";
import { isBuiltin } from "node:module";
import { dirname, relative, resolve, sep } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const PUBLIC_IMPORTS = new Set();
for (const name of ["ui", "patient-core", "patient-infrastructure-digistat"]) {
  const manifest = JSON.parse(
    readFileSync(resolve(ROOT, "packages", name, "package.json"), "utf8"),
  );
  for (const key of Object.keys(manifest.exports)) {
    PUBLIC_IMPORTS.add(manifest.name + key.slice(1));
  }
}

function workspacePath(filename) {
  return relative(ROOT, filename).split(sep).join("/");
}

const SERVER_PATH =
  /^apps\/web\/(?:config|composition-root|app\/api|security|proxy)(?:[/.]|$)/;
const PRESENTATION_PATH = /^apps\/web\/(?:features|components|app)(?:[/.]|$)/;

function violation(file, source, client) {
  const config = file.startsWith("apps/web/config/");
  if (
    client &&
    (isBuiltin(source) ||
      ["server-only", "next/headers", "next/server"].includes(source))
  )
    return "Keep server APIs outside browser modules.";
  if (config && (source === "@ascom/ui" || source.startsWith("@ascom/ui/")))
    return "Server configuration cannot depend on UI.";

  const [group, name] = file.split("/");
  const owner = group + "/" + name;
  if (
    source.startsWith(".") ||
    source.startsWith("@/") ||
    source.startsWith("/")
  ) {
    const target = workspacePath(
      source.startsWith("@/")
        ? resolve(ROOT, "apps/web", source.slice(2))
        : resolve(ROOT, dirname(file), source),
    );
    if (target !== owner && !target.startsWith(owner + "/"))
      return "Use public workspace exports instead of crossing project directories.";
    if (client && SERVER_PATH.test(target))
      return "Use the same-origin REST API instead of importing server modules.";
    if (config && PRESENTATION_PATH.test(target))
      return "Server configuration cannot depend on app components or features.";
    return;
  }
  const dependency = source.split("/")[0];
  if (
    owner === "packages/patient-core" &&
    (isBuiltin(source) || ["openapi-fetch", "ky"].includes(dependency))
  )
    return "Keep transport and Node APIs outside patient-core.";
  if (
    [
      "packages/patient-core",
      "packages/patient-infrastructure-digistat",
    ].includes(owner) &&
    ["react", "react-dom", "next"].includes(dependency)
  )
    return "Keep React and Next.js outside patient libraries.";
  if (!source.startsWith("@ascom/")) return;
  if (!PUBLIC_IMPORTS.has(source))
    return "Import only public workspace exports.";
  if (owner === "packages/ui" || owner === "packages/patient-core")
    return "Keep UI and core independent of other workspace packages.";
  if (
    owner === "packages/patient-infrastructure-digistat" &&
    source !== "@ascom/patient-core"
  )
    return "The adapter may depend only on patient-core within this workspace.";
  if (
    source === "@ascom/patient-infrastructure-digistat" &&
    !file.startsWith("apps/web/composition-root/")
  )
    return "Import Digistat only in the web composition root.";
}

export const importBoundaries = {
  meta: { type: "problem", schema: [] },
  create(context) {
    const file = workspacePath(context.filename);
    const client =
      /^apps\/web\/(?:features|lib|components)\//.test(file) ||
      context.sourceCode.ast.body.some(
        (node) => node.directive === "use client",
      );
    function check({ source }) {
      const specifier =
        source?.type === "TemplateLiteral" && source.expressions.length === 0
          ? source.quasis[0].value.cooked
          : source?.value;
      if (typeof specifier !== "string") return;
      const message = violation(file, specifier, client);
      if (message) context.report({ node: source, message });
    }
    return {
      ImportDeclaration: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
      ImportExpression: check,
      TSImportType: check,
      TSExternalModuleReference: (node) => check({ source: node.expression }),
      "CallExpression[callee.name='require']": (node) =>
        check({ source: node.arguments[0] }),
    };
  },
};
