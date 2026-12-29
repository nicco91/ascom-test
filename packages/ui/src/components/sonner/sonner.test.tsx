import {
  fireEvent,
  render,
  screen,
  within,
  waitFor,
} from "@testing-library/react";
import { expect, it } from "vitest";
import { Toaster, toast } from "../../index";
it("announces feedback in a named live region and allows dismissal", async () => {
  render(<Toaster closeButton />);
  const region = screen.getByRole("region", { name: /Notifications/i });
  expect(region.getAttribute("aria-live")).toBe("polite");
  toast.success("Changes saved");
  expect(await within(region).findByText("Changes saved")).toBeTruthy();
  fireEvent.click(within(region).getByRole("button", { name: /close/i }));
  await waitFor(() => expect(screen.queryByText("Changes saved")).toBeNull());
});
