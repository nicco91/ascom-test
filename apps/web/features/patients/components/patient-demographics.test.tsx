import { fireEvent, render, screen, renderHook } from "@testing-library/react";
import { expect, test } from "vitest";
import { useDemographics } from "@/features/patients/hooks/use-demographics";
import { PatientDemographics } from "./patient-demographics";

test("edits names immediately and presents the date as text", () => {
  const { result } = renderHook(() =>
    useDemographics({ id: 1, sex: "X", givenName: "Ari" }),
  );
  render(
    <PatientDemographics
      form={result.current}
      birthDate="2001-02-03T00:00:00"
    />,
  );
  expect(screen.getByRole("combobox", { name: "Sex" }).textContent).toBe("X");
  expect(screen.getByDisplayValue("Ari")).toBeTruthy();
  fireEvent.change(screen.getByRole("textbox", { name: "Family name" }), {
    target: { value: "Lane" },
  });
  expect(result.current.getValues("familyName")).toBe("Lane");
  expect(screen.getByText("3 Feb 2001")).toBeTruthy();
  expect(screen.getAllByRole("textbox")).toHaveLength(2);
});
