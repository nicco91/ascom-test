import { QueryProvider } from "@/app/query-provider";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, test, expect, vi } from "vitest";
import { PatientGrid } from "./patient-grid";
afterEach(async () => {
  cleanup();
  // Let Radix finish deferred focus restoration before jsdom shuts down.
  await new Promise<void>((resolve) =>
    setTimeout(() => requestAnimationFrame(() => resolve()), 0),
  );
  vi.unstubAllGlobals();
});

test("uses fresh readings when the same patient is fetched again", () => {
  const view = render(<PatientGrid patients={[{ id: 1 }]} />);
  view.rerender(
    <PatientGrid patients={[{ id: 1, parameters: [{ alarm: true }] }]} />,
  );
  expect(screen.getByRole("cell", { name: "Alarm" })).toBeTruthy();
  expect(screen.queryByRole("cell", { name: "None" })).toBeNull();
});
test("keeps the name filter across refresh and clears it", () => {
  const patients = [
    { id: 1, familyName: "Vale" },
    { id: 2, givenName: "Ari" },
  ];
  const view = render(<PatientGrid patients={patients} />);
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "ari" } });
  view.rerender(
    <PatientGrid patients={[...patients, { id: 3, givenName: "Marin" }]} />,
  );
  expect(screen.getByText("Marin")).toBeTruthy();
  expect(screen.queryByText("Vale")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Reset filters" }));
  expect(screen.getByText("Vale")).toBeTruthy();
});

test("cycles ascending, descending and original order on data headers only", () => {
  render(
    <PatientGrid
      patients={[
        { id: 1, familyName: "Vale" },
        { id: 2, familyName: "Ari" },
      ]}
    />,
  );
  for (const header of screen.getAllByRole("columnheader")) {
    if (header.textContent === "Actions") {
      expect(within(header).queryByRole("button")).toBeNull();
      continue;
    }
    const button = within(header).getByRole("button");
    for (const direction of ["ascending", "descending", null]) {
      fireEvent.click(button);
      expect(header.getAttribute("aria-sort")).toBe(direction);
      if (header.textContent === "Family name")
        expect(screen.getAllByRole("cell")[0]?.textContent).toBe(
          direction === "ascending" ? "Ari" : "Vale",
        );
    }
  }
});

test("announces no matches and restores the sorted results on reset", () => {
  render(
    <PatientGrid
      patients={[
        { id: 1, familyName: "Vale" },
        { id: 2, familyName: "Ari" },
      ]}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Family name" }));
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzz" } });
  expect(screen.getByRole("status").textContent).toContain(
    "No matching patients",
  );
  expect(
    screen
      .getByRole("cell", { name: /No matching patients/ })
      .getAttribute("colspan"),
  ).toBe("7");
  fireEvent.click(screen.getByRole("button", { name: "Reset filters" }));
  expect(screen.getByRole("status").textContent).toBe("2 of 2 patients");
  expect(screen.getAllByRole("cell")[0]?.textContent).toBe("Ari");
});
function stubRadioMeasurements() {
  // Radix measures native form radios with ResizeObserver, missing in jsdom.
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
}
test("opens the sorted patient by identity and preserves the grid on cancel", async () => {
  stubRadioMeasurements();
  render(
    <PatientGrid
      patients={[
        { id: 1, familyName: "Vale" },
        { id: 2, familyName: "Ari" },
      ]}
    />,
    { wrapper: QueryProvider },
  );
  fireEvent.click(screen.getByRole("button", { name: "Family name" }));
  fireEvent.click(screen.getByRole("button", { name: "View details for Ari" }));
  expect(screen.getByDisplayValue("Ari")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getAllByRole("cell")[0]?.textContent).toBe("Ari");
});
test("opens a patient once with Enter and ignores key repeats", () => {
  stubRadioMeasurements();
  render(<PatientGrid patients={[{ id: 7, familyName: "Vale" }]} />, {
    wrapper: QueryProvider,
  });
  const button = screen.getByRole("button", { name: "View details for Vale" });
  fireEvent.keyDown(button, { key: "Enter", repeat: true });
  expect(screen.queryByRole("dialog")).toBeNull();
  fireEvent.keyDown(button, { key: "Enter" });
  expect(screen.getByRole("dialog", { name: "Patient details" })).toBeTruthy();
});

test("keeps the original draft and latest readings across refreshes until explicit dismissal", () => {
  stubRadioMeasurements();
  const original = { id: 1, familyName: "Vale", givenName: "Alex" };
  const view = render(<PatientGrid patients={[original]} />, {
    wrapper: QueryProvider,
  });
  fireEvent.click(
    screen.getByRole("button", { name: "View details for Alex Vale" }),
  );
  fireEvent.change(screen.getByRole("textbox", { name: "Family name" }), {
    target: { value: "Lane" },
  });
  view.rerender(
    <PatientGrid
      patients={[
        {
          ...original,
          givenName: "Remote",
          parameters: [{ name: "Pulse", value: 72 }],
        },
      ]}
    />,
  );
  expect(screen.getByDisplayValue("Alex")).toBeTruthy();
  expect(screen.getByRole("cell", { name: "Pulse" })).toBeTruthy();
  view.rerender(<PatientGrid patients={[]} />);
  expect(screen.getByDisplayValue("Lane")).toBeTruthy();
  expect(screen.getByRole("alert").textContent).toContain(
    "no longer available",
  );
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  fireEvent.click(screen.getByRole("button", { name: "Discard changes" }));
  view.rerender(<PatientGrid patients={[original]} />);
  expect(screen.queryByRole("dialog")).toBeNull();
});
