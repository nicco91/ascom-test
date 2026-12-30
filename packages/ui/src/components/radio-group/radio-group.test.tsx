import { render, screen, fireEvent } from "@testing-library/react";
import { expect, test } from "vitest";
import { RadioGroup, RadioGroupItem } from "./radio-group";

test("selects only one enabled option", () => {
  render(
    <RadioGroup aria-label="Layout" defaultValue="list">
      <RadioGroupItem value="list" aria-label="List" />
      <RadioGroupItem value="grid" aria-label="Grid" />
      <RadioGroupItem value="map" aria-label="Map" disabled />
    </RadioGroup>,
  );
  expect(screen.getByRole("radiogroup", { name: "Layout" })).toBeTruthy();
  fireEvent.click(screen.getByRole("radio", { name: "Grid" }));
  fireEvent.click(screen.getByRole("radio", { name: "Map" }));
  expect(
    screen.getByRole("radio", { checked: true }).getAttribute("aria-label"),
  ).toBe("Grid");
});
