import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Separator } from "../../index";
it("defaults to decoration and exposes meaningful boundaries on request", () => {
  const { rerender } = render(<Separator />);
  expect(screen.queryByRole("separator")).toBeNull();
  rerender(<Separator decorative={false} />);
  expect(screen.getByRole("separator")).toBeTruthy();
  rerender(<Separator decorative={false} orientation="vertical" />);
  expect(screen.getByRole("separator").getAttribute("aria-orientation")).toBe(
    "vertical",
  );
});
