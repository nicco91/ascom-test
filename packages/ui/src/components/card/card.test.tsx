import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { Card } from "../../index";

it("keeps actions accessible inside a named group", () => {
  render(
    <Card role="group" aria-label="Report">
      <button type="button">View report</button>
    </Card>,
  );
  const group = screen.getByRole("group", { name: "Report" });
  expect(
    within(group).getByRole("button", { name: "View report" }),
  ).toBeTruthy();
});
