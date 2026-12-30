import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { Toaster, toast } from "../../index";

it("announces feedback in a named live region and allows dismissal", async () => {
  vi.useFakeTimers();
  const { unmount } = render(<Toaster closeButton />);
  try {
    const region = screen.getByRole("region", { name: /Notifications/i });
    expect(region.getAttribute("aria-live")).toBe("polite");
    await act(async () => {
      toast.success("Changes saved", { duration: Infinity });
      await vi.runAllTimersAsync();
    });
    expect(within(region).getByText("Changes saved")).toBeTruthy();
    fireEvent.click(within(region).getByRole("button", { name: /close/i }));
    // Finish dismissal and animation frames before jsdom tears down window.
    await act(async () => {
      await vi.runAllTimersAsync();
    });
    expect(screen.queryByText("Changes saved")).toBeNull();
  } finally {
    unmount();
    vi.useRealTimers();
  }
});
