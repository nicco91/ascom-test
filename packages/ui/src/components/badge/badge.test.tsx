import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Badge } from "../../index";
it("shows a readable status and preserves a composed link", () => {
  render(
    <>
      <Badge variant="destructive">
        <svg aria-hidden="true" />
        Overdue
      </Badge>
      <Badge asChild>
        <a href="#history">History</a>
      </Badge>
    </>,
  );
  expect(screen.getByText("Overdue")).toBeTruthy();
  expect(
    screen.getByRole("link", { name: "History" }).getAttribute("href"),
  ).toBe("#history");
});
