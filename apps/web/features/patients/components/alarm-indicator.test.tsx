import { render, screen } from "@testing-library/react";
import { test, expect } from "vitest";
import { AlarmIndicator } from "./alarm-indicator";

test("communicates alarm state without relying on color", () => {
  const view = render(<AlarmIndicator active />);
  expect(screen.getByText("Alarm")).toBeTruthy();
  view.rerender(<AlarmIndicator active={false} />);
  expect(screen.queryByText("Alarm")).toBeNull();
  expect(screen.getByText("None")).toBeTruthy();
});
