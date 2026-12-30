import { importBoundaries } from "./tooling/import-boundaries.mjs";
import next from "eslint-config-next/core-web-vitals";
import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import prettier from "eslint-config-prettier/flat";
import hooks from "eslint-plugin-react-hooks";
import refresh from "eslint-plugin-react-refresh";
import ts from "typescript-eslint";

// Keep the workspace TypeScript parser and React rules across all packages.
const nextPlugin = next.find((config) => config.name === "next").plugins[
  "@next/next"
];

export default defineConfig(
  globalIgnores([
    ".agents/**",
    ".codex/**",
    "**/dist/**",
    "**/.next/**",
    "**/next-env.d.ts",
    "**/coverage/**",
    ".husky/_/**",
  ]),
  js.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    extends: [ts.configs.recommended, hooks.configs.flat.recommended],
  },
  {
    files: ["packages/**/*.tsx", "apps/showcase/**/*.tsx"],
    extends: [refresh.configs.vite],
  },
  {
    files: [
      "apps/web/proxy*.ts",
      "apps/web/{app,features,lib,security,composition-root,config}/**/*.{ts,tsx}",
    ],
    plugins: { "@next/next": nextPlugin },
    settings: { next: { rootDir: "apps/web/" } },
    rules: nextPlugin.configs["core-web-vitals"].rules,
  },
  {
    files: ["{apps,packages}/*/**/*.{ts,tsx,js,jsx,mjs,cjs,mts,cts}"],
    plugins: {
      workspace: { rules: { "import-boundaries": importBoundaries } },
    },
    rules: { "workspace/import-boundaries": "error" },
  },
  prettier,
);
