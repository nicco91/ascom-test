import type { Meta, StoryObj } from "@storybook/react-vite";
import { Plus, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@ascom/ui";

export default {
  title: "Components/Button",
  component: Button,
  parameters: { layout: "centered" },
} satisfies Meta<typeof Button>;

export const Variants: StoryObj = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button>Save</Button>
      <Button variant="secondary">Cancel</Button>
      <Button variant="outline">Export</Button>
      <Button variant="ghost">More</Button>
      <Button variant="destructive">Delete</Button>
      <Button variant="link" asChild>
        <a href="#help">Help</a>
      </Button>
    </div>
  ),
};

export const SizesAndIcons: StoryObj = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button size="sm">Small</Button>
      <Button>
        <Plus aria-hidden />
        Add
      </Button>
      <Button size="lg">Large</Button>
      <Button size="icon" aria-label="Search">
        <Search aria-hidden />
      </Button>
    </div>
  ),
};

export const Keyboard: StoryObj = {
  render: function KeyboardExample() {
    const [count, setCount] = useState(0);
    return (
      <div className="flex flex-wrap items-center gap-4">
        <Button onClick={() => setCount((value) => value + 1)}>
          Increment
        </Button>
        <Button disabled>Disabled</Button>
        <Button variant="outline" onClick={() => setCount(0)}>
          Reset
        </Button>
        <output>{count}</output>
      </div>
    );
  },
};
