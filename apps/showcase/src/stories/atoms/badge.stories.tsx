import { Badge } from "@ascom/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CircleCheck, TriangleAlert } from "lucide-react";
export default {
  title: "Atoms/Badge",
  component: Badge,
  parameters: { layout: "centered" },
} satisfies Meta<typeof Badge>;
export const Variants: StoryObj = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Badge>Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="ghost">Ghost</Badge>
      <Badge variant="destructive">Destructive</Badge>
      <Badge variant="link" asChild>
        <a href="#history">Link</a>
      </Badge>
    </div>
  ),
};
export const Status: StoryObj = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Badge>
        <CircleCheck aria-hidden />
        Complete
      </Badge>
      <Badge variant="destructive">
        <TriangleAlert aria-hidden />
        Needs attention
      </Badge>
    </div>
  ),
};
