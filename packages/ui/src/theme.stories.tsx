import type { Meta, StoryObj } from "@storybook/react-vite";

export default { title: "Foundations/Colors" } satisfies Meta;

export const SemanticColors: StoryObj = {
  render: () => (
    <ul className="grid gap-3 p-6 sm:grid-cols-2">
      {Object.entries({
        Primary: "bg-primary text-primary-foreground",
        Secondary: "bg-secondary text-secondary-foreground",
        Accent: "bg-accent text-accent-foreground",
        Muted: "bg-muted text-muted-foreground",
        Destructive: "bg-destructive text-destructive-foreground",
        Background: "bg-background text-foreground",
      }).map(([name, classes]) => (
        <li key={name} className={`rounded-lg p-5 font-medium ${classes}`}>
          {name}
        </li>
      ))}
    </ul>
  ),
};
