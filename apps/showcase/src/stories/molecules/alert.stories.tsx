import { Alert, AlertDescription, AlertTitle } from "@ascom/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Info, TriangleAlert } from "lucide-react";
export default {
  title: "Molecules/Alert",
  component: Alert,
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Alert>;
export const Default: StoryObj = {
  render: () => (
    <Alert aria-labelledby="notice">
      <Info aria-hidden />
      <AlertTitle id="notice">Update available</AlertTitle>
      <AlertDescription>
        Refresh the page to load the latest version.
      </AlertDescription>
    </Alert>
  ),
};
export const Destructive: StoryObj = {
  render: () => (
    <Alert variant="destructive" aria-labelledby="failure">
      <TriangleAlert aria-hidden />
      <AlertTitle id="failure">Save failed</AlertTitle>
      <AlertDescription>Check your connection and try again.</AlertDescription>
    </Alert>
  ),
};
