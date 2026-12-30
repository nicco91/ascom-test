import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import RootLayout from "./layout";

test("renders page content in an English document", () => {
  render(
    <RootLayout>
      <main>Patients</main>
    </RootLayout>,
    { container: document },
  );
  expect(document.documentElement.lang).toBe("en");
  expect(screen.getByRole("main").textContent).toBe("Patients");
});
