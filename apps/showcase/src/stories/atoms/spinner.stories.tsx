import { Button, Spinner } from "@ascom/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
export default {
  title: "Atoms/Spinner",
  component: Spinner,
  parameters: { layout: "centered" },
} satisfies Meta<typeof Spinner>;
export const Default: StoryObj = {};
export const Sizes: StoryObj = {
  render: () => (
    <div className="flex items-center gap-4">
      <Spinner className="size-3" />
      <Spinner />
      <Spinner className="size-6" />
      <Spinner className="size-8" />
    </div>
  ),
};
export const WithButton: StoryObj = {
  render: () => (
    <Button disabled aria-busy="true">
      <Spinner aria-hidden="true" />
      Saving…
    </Button>
  ),
};
