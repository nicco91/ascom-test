import { render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import Page from "./page";

test("identifies the patient management page in the main landmark", () => {
  render(<Page />);
  const main = within(screen.getByRole("main"));
  expect(
    main.getByRole("heading", { level: 1, name: "Patient management" }),
  ).toBeTruthy();
});
