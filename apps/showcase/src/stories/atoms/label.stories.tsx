import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input, Label } from "@ascom/ui";

export default { title: "Atoms/Label", component: Label } satisfies Meta<
  typeof Label
>;
export const Default: StoryObj = {
  render: () => (
    <div className="mx-auto grid max-w-sm gap-2">
      <Label htmlFor="name">Display name</Label>
      <Input id="name" />
    </div>
  ),
};
export const Disabled: StoryObj = {
  render: () => (
    <div className="group mx-auto grid max-w-sm gap-2" data-disabled="true">
      <Label htmlFor="disabled-name">Display name</Label>
      <Input id="disabled-name" disabled />
    </div>
  ),
};
