import { Card } from "@ascom/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
export default { title: "Molecules/Card", component: Card } satisfies Meta<
  typeof Card
>;
export const Default: StoryObj<typeof Card> = {
  args: {
    className: "max-w-sm px-6",
    children: (
      <>
        <h3 className="font-semibold">Monthly report</h3>
        <p className="text-sm text-muted-foreground">
          All entries have been reviewed.
        </p>
      </>
    ),
  },
};
