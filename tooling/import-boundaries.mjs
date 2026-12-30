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

function violation(file, source) {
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
    function check({ source }) {
      if (typeof source?.value !== "string") return;
      const message = violation(file, source.value);
      if (message) context.report({ node: source, message });
    }
    return {
      ImportDeclaration: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
      ImportExpression: check,
    };
  },
};
