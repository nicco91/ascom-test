import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { PatientDetailsDialog } from "./patient-details-dialog";
afterEach(cleanup);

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
  );
  const dialog = screen.getByRole("dialog", { name: "Patient details" });
  expect(document.activeElement).toBe(
    screen.getByRole("textbox", { name: "Family name" }),
  );
  expect(screen.getByRole("combobox").textContent).toBe("Female");
  fireEvent.keyDown(dialog, { key: "Escape" });
  expect(onClose).toHaveBeenCalledOnce();
  view.unmount();
  await waitFor(() => expect(document.activeElement).toBe(trigger));
  trigger.remove();
});
