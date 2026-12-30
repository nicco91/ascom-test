import type { Meta, StoryObj } from "@storybook/react-vite";
import { Label, RadioGroup, RadioGroupItem } from "@ascom/ui";

const meta = {
  title: "Molecules/RadioGroup",
  component: RadioGroup,
  subcomponents: { RadioGroupItem },
  parameters: { layout: "centered" },
  render: (args) => (
    <RadioGroup aria-label="Layout" {...args}>
      {["List", "Grid"].map((value) => (
        <Label key={value}>
          <RadioGroupItem value={value} />
          {value}
        </Label>
      ))}
    </RadioGroup>
  ),
} satisfies Meta<typeof RadioGroup>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Selected: Story = { args: { defaultValue: "List" } };
export const Disabled: Story = {
  args: { defaultValue: "Grid", disabled: true },
};
