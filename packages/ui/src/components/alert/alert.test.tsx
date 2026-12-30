import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { Alert, AlertDescription, AlertTitle } from "../../index";
it("exposes a named alert with actionable details", () => {
  render(
    <Alert variant="destructive" aria-labelledby="title">
      <AlertTitle id="title">Save failed</AlertTitle>
      <AlertDescription>Check your connection and try again.</AlertDescription>
    </Alert>,
  );
  const alert = screen.getByRole("alert", { name: "Save failed" });
  expect(
    within(alert).getByText("Check your connection and try again."),
  ).toBeTruthy();
});
