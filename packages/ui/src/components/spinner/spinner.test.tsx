import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Spinner } from "../../index";
it("names the loading status and accepts a specific operation", () => {
  const { rerender } = render(<Spinner />);
  expect(screen.getByRole("status", { name: "Loading" })).toBeTruthy();
  rerender(<Spinner aria-label="Saving" />);
  expect(screen.getByRole("status", { name: "Saving" })).toBeTruthy();
});
