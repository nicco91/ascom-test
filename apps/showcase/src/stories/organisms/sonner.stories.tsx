import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Toaster, toast } from "@ascom/ui";

const messages = {
  default: "A new version is available.",
  success: "Changes saved.",
  error: "Save failed. Try again.",
  warning: "Your session expires in five minutes.",
  info: "The export is running in the background.",
};
type Kind = keyof typeof messages;
const meta = {
  title: "Organisms/Sonner",
  parameters: { layout: "centered" },
  render: ({ kind }: { kind: Kind }) => (
    <>
      <Button
        onClick={() => {
          const notify = kind === "default" ? toast : toast[kind];
          notify(messages[kind]);
        }}
      >
        Show notification
      </Button>
      <Toaster closeButton />
    </>
  ),
} satisfies Meta<{ kind: Kind }>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = { args: { kind: "default" } };
export const Success: Story = { args: { kind: "success" } };
export const Error: Story = { args: { kind: "error" } };
export const Warning: Story = { args: { kind: "warning" } };
export const Info: Story = { args: { kind: "info" } };
