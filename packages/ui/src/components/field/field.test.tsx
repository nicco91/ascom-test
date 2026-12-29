import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
  Input,
} from "../../index";
afterEach(cleanup);
it("groups named controls and connects their descriptions", () => {
  render(
    <FieldSet>
      <FieldLegend>Contact</FieldLegend>
      <FieldGroup>
        <Field orientation="horizontal">
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <FieldContent>
            <Input id="email" aria-describedby="hint" />
            <FieldDescription id="hint">Work address</FieldDescription>
          </FieldContent>
        </Field>
        <FieldSeparator>Or</FieldSeparator>
        <Field>
          <FieldTitle id="phone-label">Phone</FieldTitle>
          <Input aria-labelledby="phone-label" />
        </Field>
      </FieldGroup>
    </FieldSet>,
  );
  const contact = within(screen.getByRole("group", { name: "Contact" }));
  expect(
    contact.getByRole("textbox", {
      name: "Email",
      description: "Work address",
    }),
  ).toBeTruthy();
  expect(contact.getByRole("textbox", { name: "Phone" })).toBeTruthy();
  expect(contact.getByText("Or")).toBeTruthy();
});
it("associates the alert with the invalid input", () => {
  render(
    <Field data-invalid="true">
      <FieldLabel htmlFor="code">Code</FieldLabel>
      <Input id="code" aria-invalid aria-describedby="error" />
      <FieldError id="error">Code is required</FieldError>
    </Field>,
  );
  expect(
    screen
      .getByRole("textbox", { name: "Code", description: "Code is required" })
      .getAttribute("aria-invalid"),
  ).toBe("true");
  expect(screen.getByRole("alert").textContent).toBe("Code is required");
});
it("announces distinct errors and clears the alert when valid", () => {
  const error = { message: "Too short" };
  const { rerender } = render(<FieldError errors={[error, error]} />);
  expect(screen.getByRole("alert").textContent).toBe("Too short");
  rerender(<FieldError errors={[error, { message: "Use digits" }, error]} />);
  expect(
    screen.getAllByRole("listitem").map((item) => item.textContent),
  ).toEqual(["Too short", "Use digits"]);
  rerender(<FieldError errors={[]} />);
  expect(screen.queryByRole("alert")).toBeNull();
});
