import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import prettier from "eslint-config-prettier/flat";
import hooks from "eslint-plugin-react-hooks";
import refresh from "eslint-plugin-react-refresh";
import ts from "typescript-eslint";

export default defineConfig(
  globalIgnores([
    ".agents/**",
    ".codex/**",
    "**/dist/**",
    "**/coverage/**",
    ".husky/_/**",
  ]),
  js.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      ts.configs.recommended,
      hooks.configs.flat.recommended,
      refresh.configs.vite,
    ],
  },
  prettier,
);
