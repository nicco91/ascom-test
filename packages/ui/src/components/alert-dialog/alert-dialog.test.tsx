import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "../../index";
it("defaults to cancellation and only confirms on explicit action", async () => {
  const confirm = vi.fn();
  render(
    <AlertDialog>
      <AlertDialogTrigger>Remove</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia aria-hidden>!</AlertDialogMedia>
          <AlertDialogTitle>Remove file?</AlertDialogTitle>
          <AlertDialogDescription>
            This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={confirm}>
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>,
  );
  const trigger = screen.getByRole("button", { name: "Remove" });
  const open = async () => {
    fireEvent.click(trigger);
    const cancel = screen.getByRole("button", { name: "Cancel" });
    await waitFor(() => expect(document.activeElement).toBe(cancel));
    return cancel;
  };
  const restored = () =>
    waitFor(() => expect(document.activeElement).toBe(trigger));
  const cancel = await open();
  expect(
    screen.getByRole("alertdialog", {
      name: "Remove file?",
      description: "This cannot be undone.",
    }),
  ).toBeTruthy();
  fireEvent.keyDown(cancel, { key: "Escape" });
  await restored();
  fireEvent.click(await open());
  await restored();
  expect(confirm).not.toHaveBeenCalled();
  await open();
  fireEvent.click(screen.getByRole("button", { name: "Delete" }));
  await restored();
  expect(confirm).toHaveBeenCalledOnce();
});
