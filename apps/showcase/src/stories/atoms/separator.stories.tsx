import { Separator } from "@ascom/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
export default {
  title: "Atoms/Separator",
  component: Separator,
  parameters: { layout: "centered" },
} satisfies Meta<typeof Separator>;
export const Horizontal: StoryObj = {
  render: () => (
    <div className="grid w-56 gap-3">
      <p>Recent items</p>
      <Separator decorative={false} />
      <p>Archived items</p>
    </div>
  ),
};
export const Vertical: StoryObj = {
  render: () => (
    <div className="flex h-6 items-center gap-3 text-sm">
      <span>12 items</span>
      <Separator orientation="vertical" />
      <span>Updated today</span>
    </div>
  ),
};
