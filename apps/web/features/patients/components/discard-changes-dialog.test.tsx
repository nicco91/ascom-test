import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, test, expect, vi } from "vitest";
import { DiscardChangesDialog } from "./discard-changes-dialog";

afterEach(cleanup);

test("focuses the safe choice and discards only after explicit confirmation", () => {
  const discard = vi.fn();
  const change = vi.fn();
  render(
    <DiscardChangesDialog
      open
      onOpenChange={change}
      onKeepEditing={vi.fn()}
      onDiscard={discard}
    />,
  );
  expect(
    screen.getByRole("alertdialog", { name: "Discard changes?" }),
  ).toBeTruthy();
  const keep = screen.getByRole("button", { name: "Keep editing" });
  expect(document.activeElement).toBe(keep);
  fireEvent.click(keep);
  expect(change).toHaveBeenCalledWith(false);
  expect(discard).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Discard changes" }));
  expect(discard).toHaveBeenCalledOnce();
});
