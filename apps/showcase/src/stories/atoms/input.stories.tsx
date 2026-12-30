import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from "@ascom/ui";

const meta = {
  title: "Atoms/Input",
  component: Input,
  args: { "aria-label": "Display name", placeholder: "Display name" },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Input>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
export const ReadOnly: Story = {
  args: { readOnly: true, defaultValue: "Alex" },
};
export const Invalid: Story = {
  render: (args) => (
    <>
      <Input {...args} aria-invalid aria-describedby="name-error" />
      <p className="mt-2 text-sm text-destructive" id="name-error">
        Enter a display name.
      </p>
    </>
  ),
};
