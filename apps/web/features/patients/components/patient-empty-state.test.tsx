import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { PatientEmptyState } from "./patient-empty-state";
test("offers filter reset advice only when patient records exist", () => {
  const view = render(<PatientEmptyState emptyList />);
  expect(screen.getByRole("status").textContent).toContain(
    "No patients available",
  );
  expect(screen.queryByText(/reset the filters/)).toBeNull();
  view.rerender(<PatientEmptyState emptyList={false} />);
  expect(screen.getByRole("status").textContent).toContain(
    "No matching patients",
  );
  expect(screen.getByText(/reset the filters/)).toBeTruthy();
  view.unmount();
});
