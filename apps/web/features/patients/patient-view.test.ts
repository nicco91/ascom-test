import { expect, test } from "vitest";
import { toPatientView } from "./patient-view";

test("keeps the original nullable record and calendar timestamp", () => {
  const record = {
    id: 1,
    sex: "X",
    givenName: null,
    birthDate: "2001-02-03T00:00:00",
    parameters: null,
  };
  expect(toPatientView(record)).toEqual({
    ...record,
    parameters: [],
    original: record,
  });
});
