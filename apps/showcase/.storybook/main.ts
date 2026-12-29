import type { StorybookConfig } from "@storybook/react-vite";
import tailwindcss from "@tailwindcss/vite";

export default {
  framework: "@storybook/react-vite",
  stories: ["../src/stories/**/*.stories.tsx"],
  viteFinal(config) {
    config.plugins = [...(config.plugins ?? []), tailwindcss()];
    return config;
  },
} satisfies StorybookConfig;
