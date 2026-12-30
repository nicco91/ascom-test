import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { Input } from "../../index";

it("reports edits and exposes an associated validation message", () => {
  const change = vi.fn();
  render(
    <>
      <Input
        aria-label="Name"
        aria-invalid
        aria-describedby="error"
        onChange={change}
      />
      <p id="error">Name is required</p>
    </>,
  );
  const input = screen.getByRole("textbox", {
    name: "Name",
    description: "Name is required",
  });
  expect(input.getAttribute("aria-invalid")).toBe("true");
  fireEvent.change(input, { target: { value: "Alex" } });
  expect(screen.getByDisplayValue("Alex")).toBe(input);
  expect(change).toHaveBeenCalledOnce();
});

it("keeps read-only values in form data and excludes disabled controls", () => {
  render(
    <form aria-label="Settings">
      <Input name="code" readOnly defaultValue="ABC" />
      <Input name="key" disabled defaultValue="XYZ" />
    </form>,
  );
  const form = screen.getByRole("form", { name: "Settings" });
  if (!(form instanceof HTMLFormElement)) throw new Error("Expected a form");
  expect(Object.fromEntries(new FormData(form))).toEqual({ code: "ABC" });
});
