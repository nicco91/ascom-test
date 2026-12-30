import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { Input, Label } from "../../index";
it("names and activates the associated control unless disabled", () => {
  const activate = vi.fn();
  const view = (disabled: boolean) => (
    <>
      <Label htmlFor="title">Title</Label>
      <Input id="title" disabled={disabled} onClick={activate} />
    </>
  );
  const { rerender } = render(view(false));
  expect(screen.getByRole("textbox", { name: "Title" })).toBeTruthy();
  screen.getByText("Title").click();
  expect(activate).toHaveBeenCalledOnce();
  rerender(view(true));
  screen.getByText("Title").click();
  expect(activate).toHaveBeenCalledOnce();
});
