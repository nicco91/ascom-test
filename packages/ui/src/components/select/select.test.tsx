import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, onTestFinished, vi } from "vitest";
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
} from "../../index";
afterEach(cleanup);

it("exposes a disabled trigger with a description", () => {
  render(
    <>
      <Select disabled>
        <SelectTrigger aria-label="Color" aria-describedby="reason">
          <SelectValue placeholder="Choose" />
        </SelectTrigger>
      </Select>
      <p id="reason">Unavailable</p>
    </>,
  );
  const trigger = screen.getByRole("combobox", {
    name: "Color",
    description: "Unavailable",
  });
  trigger.focus();
  expect(document.activeElement).not.toBe(trigger);
});

it("selects an enabled option by keyboard and closes the list", async () => {
  // jsdom has no layout engine. Only stub the missing scroll API for this test.
  if (!("scrollIntoView" in HTMLElement.prototype)) {
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      value: vi.fn(),
    });
    onTestFinished(() => {
      Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
    });
  }
  const change = vi.fn();
  render(
    <>
      <Label htmlFor="color">Color</Label>
      <Select onValueChange={change}>
        <SelectTrigger id="color">
          <SelectValue placeholder="Choose" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Colors</SelectLabel>
            <SelectItem value="red" disabled>
              Red
            </SelectItem>
            <SelectSeparator />
            <SelectItem value="blue">Blue</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </>,
  );
  const trigger = screen.getByRole("combobox", { name: "Color" });
  fireEvent.keyDown(trigger, { key: "ArrowDown" });
  const option = await screen.findByRole("option", { name: "Blue" });
  expect(document.activeElement).toBe(option);
  fireEvent.keyDown(option, { key: "Enter" });
  expect(change).toHaveBeenCalledWith("blue");
  expect(screen.queryByRole("listbox")).toBeNull();
  expect(trigger.textContent).toContain("Blue");
});
