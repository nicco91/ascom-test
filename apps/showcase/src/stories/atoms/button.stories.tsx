import type { Meta, StoryObj } from "@storybook/react-vite";
import { Plus, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@ascom/ui";

export default {
  title: "Atoms/Button",
  component: Button,
  parameters: { layout: "centered" },
} satisfies Meta<typeof Button>;

export const Variants: StoryObj = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button>Default</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="destructive">Destructive</Button>
      <Button variant="link" asChild>
        <a href="#help">Link</a>
      </Button>
    </div>
  ),
};

export const Sizes: StoryObj = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button size="xs">Extra small</Button>
      <Button size="sm">Small</Button>
      <Button>Default</Button>
      <Button size="lg">Large</Button>
    </div>
  ),
};

export const Icons: StoryObj = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button>
        <Plus aria-hidden />
        Add
      </Button>
      {(["icon-xs", "icon-sm", "icon", "icon-lg"] as const).map((size) => (
        <Button key={size} size={size} aria-label="Search">
          <Search aria-hidden />
        </Button>
      ))}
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
