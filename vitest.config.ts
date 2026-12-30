import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": `${import.meta.dirname}/apps/web` } },
  test: {
    environment: "jsdom",
    include: [
      "apps/web/proxy.test.ts",
      "tooling/**/*.test.ts",
      "apps/web/{app,features,lib,security,composition-root,config}/**/*.test.{ts,tsx}",
      "{apps,packages}/*/src/**/*.test.{ts,tsx}",
    ],
    coverage: {
      provider: "v8",
      include: [
        "apps/web/proxy.ts",
        "apps/web/{app,features,lib,security,composition-root,config}/**/*.{ts,tsx}",
        "{apps,packages}/*/src/**/*.{ts,tsx}",
      ],
      exclude: [
        "**/*.d.ts",
        "**/*.test.{ts,tsx}",
        "**/*.stories.tsx",
        "**/*.config.ts",
        "**/openapi.generated.ts",
      ],
      thresholds: { lines: 80, statements: 80, functions: 80, branches: 75 },
    },
  },
});
