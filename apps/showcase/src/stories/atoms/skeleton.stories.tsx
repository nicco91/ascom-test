import { Skeleton } from "@ascom/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
export default {
  title: "Atoms/Skeleton",
  component: Skeleton,
  parameters: { layout: "centered" },
} satisfies Meta<typeof Skeleton>;
export const Text: StoryObj = {
  render: () => (
    <div className="grid w-56 gap-2">
      <span className="sr-only" role="status">
        Loading text
      </span>
      <Skeleton className="h-4" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  ),
};
export const List: StoryObj = {
  render: () => (
    <div className="grid gap-5">
      <span className="sr-only" role="status">
        Loading items
      </span>
      {[1, 2, 3].map((id) => (
        <div key={id} className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-full" />
          <div className="grid gap-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      ))}
    </div>
  ),
};
