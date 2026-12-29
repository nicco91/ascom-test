import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    include: ["{apps,packages}/*/{src,server}/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: ["{apps,packages}/*/{src,server}/**/*.{ts,tsx}"],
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
