import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { PatientCard } from "./patient-card";
test("exposes the full patient summary and opens the correct card", () => {
  const onOpen = vi.fn();
  const view = render(
    <PatientCard
      patient={{
        id: 1,
        givenName: "Ari",
        familyName: "Vale",
        sex: "F",
        birthDate: "2002-01-01T00:00:00",
        parameters: [{ alarm: true }],
      }}
      onOpen={onOpen}
    />,
  );
  const button = screen.getByRole("button", {
    name: "View details for Ari Vale",
    description: /Alarm.*Female.*1 Jan 2002.*1 parameter/,
  });
  fireEvent.click(button);
  expect(onOpen).toHaveBeenCalledWith(button);
  view.rerender(<PatientCard patient={{ id: 2 }} onOpen={onOpen} />);
  expect(
    screen.getByRole("button", {
      name: /Patient 2/,
      description: /No alarm.*0 parameters/,
    }),
  ).toBeTruthy();
  expect(screen.queryByText("Alarm")).toBeNull();
});
