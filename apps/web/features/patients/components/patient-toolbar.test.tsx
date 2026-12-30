import { render, screen, fireEvent } from "@testing-library/react";
import { test, expect, vi } from "vitest";
import { PatientToolbar } from "./patient-toolbar";

test("labels controls and allows clearing the no-alarm filter", () => {
  const props = {
    search: "",
    onSearch: vi.fn(),
    onAlarm: vi.fn(),
    onClear: vi.fn(),
  };
  const view = render(<PatientToolbar {...props} alarm={undefined} />);
  const clear = screen.getByRole("button", { name: "Reset filters" });
  expect(clear.hasAttribute("disabled")).toBe(true);
  view.rerender(<PatientToolbar {...props} search="  " alarm={undefined} />);
  expect(clear.hasAttribute("disabled")).toBe(true);
  fireEvent.change(
    screen.getByRole("searchbox", { name: "Search patients by name" }),
    { target: { value: "Lane" } },
  );
  expect(props.onSearch).toHaveBeenCalledWith("Lane");
  view.rerender(<PatientToolbar {...props} alarm={false} />);
  expect(
    screen.getByRole("combobox", { name: "Filter by status" }).textContent,
  ).toBe("No alarm");
  expect(clear.hasAttribute("disabled")).toBe(false);
  fireEvent.click(clear);
  expect(document.activeElement).toBe(screen.getByRole("searchbox"));
  expect(props.onClear).toHaveBeenCalledOnce();
});
