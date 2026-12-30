import { QueryProvider } from "@/app/query-provider";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { beforeEach, afterEach, expect, test, vi } from "vitest";
import { PatientDetailsDialog } from "./patient-details-dialog";
// Radix measures native form radios with ResizeObserver, missing in jsdom.
beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("opens on the first editable field and returns focus to the trigger", async () => {
  const trigger = document.createElement("button");
  document.body.append(trigger);
  const onClose = vi.fn();
  const view = render(
    <PatientDetailsDialog
      patient={{ id: 1, sex: "F" }}
      trigger={trigger}
      onClose={onClose}
    />,
    { wrapper: QueryProvider },
  );
  const dialog = screen.getByRole("dialog", { name: "Patient details" });
  expect(document.activeElement).toBe(
    screen.getByRole("textbox", { name: "Family name" }),
  );
  expect(
    screen.getByRole("radio", { name: "Female", checked: true }),
  ).toBeTruthy();
  fireEvent.keyDown(dialog, { key: "Escape" });
  expect(onClose).toHaveBeenCalledOnce();
  view.unmount();
  await waitFor(() => expect(document.activeElement).toBe(trigger));
  trigger.remove();
});
test("keeps the draft until discard is confirmed", async () => {
  const onClose = vi.fn();
  render(
    <PatientDetailsDialog
      patient={{ id: 1 }}
      trigger={document.createElement("button")}
      onClose={onClose}
    />,
    { wrapper: QueryProvider },
  );
  const name = screen.getByRole("textbox", { name: "Given name" });
  fireEvent.change(name, { target: { value: "Ari" } });
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  const keep = screen.getByRole("button", { name: "Keep editing" });
  expect(document.activeElement).toBe(keep);
  fireEvent.click(keep);
  expect(screen.getByDisplayValue("Ari")).toBeTruthy();
  expect(onClose).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  fireEvent.click(screen.getByRole("button", { name: "Discard changes" }));
  expect(onClose).toHaveBeenCalledOnce();
});
test("requires a real valid change without forcing missing fields", async () => {
  render(
    <PatientDetailsDialog
      patient={{ id: 1, familyName: "Vale", givenName: null, sex: "X" }}
      trigger={document.createElement("button")}
      onClose={vi.fn()}
    />,
    { wrapper: QueryProvider },
  );
  const save = screen.getByRole("button", { name: "Save changes" });
  const field = screen.getByRole("textbox", { name: "Family name" });
  expect(save.hasAttribute("disabled")).toBe(true);
  fireEvent.change(field, { target: { value: "  " } });
  expect(await screen.findByRole("alert")).toBeTruthy();
  expect(save.hasAttribute("disabled")).toBe(true);
  fireEvent.change(field, { target: { value: "Lane" } });
  await waitFor(() => expect(save.hasAttribute("disabled")).toBe(false));
  fireEvent.change(field, { target: { value: "Vale" } });
  await waitFor(() => expect(save.hasAttribute("disabled")).toBe(true));
});
