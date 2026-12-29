import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Label,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@ascom/ui";

export default {
  title: "Molecules/Select",
  component: Select,
  parameters: { layout: "centered" },
} satisfies Meta<typeof Select>;

function example(state: "default" | "disabled" | "invalid" | "groups") {
  const invalid = state === "invalid";
  return (
    <div className="grid gap-2">
      <Label htmlFor="fruit">Fruit</Label>
      <Select disabled={state === "disabled"}>
        <SelectTrigger
          id="fruit"
          className="w-56"
          aria-invalid={invalid}
          aria-describedby={invalid ? "fruit-error" : undefined}
        >
          <SelectValue placeholder="Choose a fruit" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {state === "groups" && <SelectLabel>Citrus</SelectLabel>}
            <SelectItem value="lemon">Lemon</SelectItem>
            <SelectItem value="lime" disabled>
              Lime
            </SelectItem>
            <SelectItem value="orange">Orange</SelectItem>
          </SelectGroup>
          {state === "groups" && (
            <>
              <SelectSeparator />
              <SelectGroup>
                <SelectLabel>Berries</SelectLabel>
                <SelectItem value="blueberry">Blueberry</SelectItem>
                <SelectItem value="raspberry">Raspberry</SelectItem>
              </SelectGroup>
            </>
          )}
        </SelectContent>
      </Select>
      {invalid && (
        <p className="text-sm text-destructive" id="fruit-error">
          Choose a fruit.
        </p>
      )}
    </div>
  );
}
export const Default: StoryObj = { render: () => example("default") };
export const Disabled: StoryObj = { render: () => example("disabled") };
export const Invalid: StoryObj = { render: () => example("invalid") };
export const Groups: StoryObj = { render: () => example("groups") };
