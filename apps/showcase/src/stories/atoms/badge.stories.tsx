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
      <Badge>Active</Badge>
      <Badge variant="secondary">Draft</Badge>
      <Badge variant="outline">Pending</Badge>
      <Badge variant="destructive">Overdue</Badge>
      <Badge variant="ghost">Archived</Badge>
      <Badge variant="link" asChild>
        <a href="#history">History</a>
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
