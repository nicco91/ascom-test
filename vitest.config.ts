import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    include: [
      "apps/web/{app,features,shared}/**/*.test.{ts,tsx}",
      "{apps,packages}/*/src/**/*.test.{ts,tsx}",
    ],
    coverage: {
      provider: "v8",
      include: [
        "apps/web/{app,features,shared}/**/*.{ts,tsx}",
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
