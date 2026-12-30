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
afterEach(async () => {
  cleanup();
  // Let Radix finish deferred focus restoration before jsdom shuts down.
  await new Promise<void>((resolve) =>
    setTimeout(() => requestAnimationFrame(() => resolve()), 0),
  );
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
  const first = screen.getByRole("textbox", { name: "Family name" });
  fireEvent.keyDown(first, { key: "Tab", shiftKey: true });
  expect(document.activeElement).toBe(
    screen.getByRole("button", { name: "Close" }),
  );
  fireEvent.keyDown(document.activeElement ?? dialog, { key: "Tab" });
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

test("prevents duplicate submissions and retains the draft for a manual retry", async () => {
  const onClose = vi.fn();
  const send = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 502 }))
    .mockResolvedValueOnce(Response.json({ id: 1, givenName: "Ari" }));
  vi.stubGlobal("fetch", send);
  render(
    <PatientDetailsDialog
      patient={{ id: 1 }}
      trigger={document.createElement("button")}
      onClose={onClose}
    />,
    { wrapper: QueryProvider },
  );
  fireEvent.change(screen.getByRole("textbox", { name: "Given name" }), {
    target: { value: "Ari" },
  });
  const save = screen.getByRole("button", { name: "Save changes" });
  await waitFor(() => expect(save.hasAttribute("disabled")).toBe(false));
  const form = save.closest("form");
  if (!form) throw new Error("Missing form");
  fireEvent.submit(form);
  fireEvent.submit(form);
  expect(await screen.findByRole("alert")).toBeTruthy();
  expect(send).toHaveBeenCalledOnce();
  expect(screen.getByDisplayValue("Ari")).toBeTruthy();
  expect(onClose).not.toHaveBeenCalled();
  fireEvent.click(save);
  await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  expect(send).toHaveBeenCalledTimes(2);
});

test.each([0, 1, 2])("shows a single summary for %i active alarms", (count) => {
  const parameters = Array.from({ length: 3 }, (_, index) => ({
    alarm: index < count,
  }));
  render(
    <PatientDetailsDialog
      patient={{ id: 1, parameters }}
      trigger={document.createElement("button")}
      onClose={vi.fn()}
    />,
    { wrapper: QueryProvider },
  );
  expect(
    screen.getByRole("dialog", {
      description: count ? /active alarm/ : /^Edit demographics/,
    }),
  ).toBeTruthy();
  expect(screen.queryAllByText("Alarm")).toHaveLength(count + (count ? 1 : 0));
  expect(screen.getByRole("dialog", { name: "Patient details" })).toBeTruthy();
});

test("blocks button and form submission while the selected patient is unavailable", async () => {
  const send = vi.fn();
  vi.stubGlobal("fetch", send);
  const props = {
    patient: { id: 1 },
    trigger: document.createElement("button"),
    onClose: vi.fn(),
  };
  const view = render(<PatientDetailsDialog {...props} />, {
    wrapper: QueryProvider,
  });
  fireEvent.change(screen.getByRole("textbox", { name: "Given name" }), {
    target: { value: "Ari" },
  });
  const save = screen.getByRole("button", { name: "Save changes" });
  await waitFor(() => expect(save.hasAttribute("disabled")).toBe(false));
  view.rerender(<PatientDetailsDialog {...props} unavailable />);
  expect(screen.getByRole("alert").textContent).toContain(
    "no longer available",
  );
  expect(save.hasAttribute("disabled")).toBe(true);
  const form = save.closest("form");
  if (!form) throw new Error("Missing form");
  fireEvent.submit(form);
  view.rerender(<PatientDetailsDialog {...props} />);
  expect(save.hasAttribute("disabled")).toBe(false);
  expect(screen.getByDisplayValue("Ari")).toBeTruthy();
  expect(send).not.toHaveBeenCalled();
});

test.each([
  [400, "Check the edited fields"],
  [403, "Save blocked"],
  [503, "Check the server credentials"],
  [502, "Verify the record"],
  [404, "no longer available"],
] as const)("retains edits and explains PATCH %i", async (status, message) => {
  const send = vi.fn().mockResolvedValue(new Response("private", { status }));
  vi.stubGlobal("fetch", send);
  render(
    <PatientDetailsDialog
      patient={{ id: 1 }}
      trigger={document.createElement("button")}
      onClose={vi.fn()}
    />,
    { wrapper: QueryProvider },
  );
  fireEvent.change(screen.getByRole("textbox", { name: "Given name" }), {
    target: { value: "Ari" },
  });
  const save = screen.getByRole("button", { name: "Save changes" });
  await waitFor(() => expect(save.hasAttribute("disabled")).toBe(false));
  fireEvent.click(save);
  expect((await screen.findByRole("alert")).textContent).toContain(message);
  expect(screen.getByDisplayValue("Ari")).toBeTruthy();
  expect(save.hasAttribute("disabled")).toBe(status === 404);
  expect(send).toHaveBeenCalledOnce();
});
