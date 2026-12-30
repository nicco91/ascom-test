import { expect, test, vi } from "vitest";
import { changedFields, patientUpdate } from "../models/patient-update";
import { createUpdatePatient } from "./update-patient";

test.each([
  {},
  { givenName: undefined },
  { familyName: "  " },
  { givenName: "" },
  { sex: "X" },
  { id: 9 },
  { parameters: [] },
  { birthDate: "2000" },
])("rejects invalid changes %j", (changes) => {
  expect(patientUpdate.safeParse({ id: 1, changes }).success).toBe(false);
});
test("merges only edits into the latest record and never creates missing patients", async () => {
  const original = { id: 1, sex: "X", givenName: null };
  const draft = { familyName: "Lane", givenName: "", sex: "X" };
  const changes = changedFields(original, draft);
  expect(changes).toEqual({ familyName: "Lane" });
  const current = {
    ...original,
    parameters: [{ value: 0 }],
    birthDate: "1990-01-01T00:00:00",
  };
  const write = vi.fn();
  const update = createUpdatePatient({
    getPatients: async () => [current],
    updatePatient: write,
  });
  const signal = new AbortController().signal;
  const input = patientUpdate.parse({ id: 1, changes });
  expect(await update(input, signal)).toEqual({
    ...current,
    familyName: "Lane",
  });
  expect(await update({ ...input, id: 2 })).toBeUndefined();
  expect(write).toHaveBeenCalledExactlyOnceWith(
    { ...current, familyName: "Lane" },
    signal,
  );
});

test("preserves the latest values when a caller passes explicit undefined fields", async () => {
  const current = { id: 1, givenName: "Alex", sex: "X", parameters: null };
  const write = vi.fn();
  const update = createUpdatePatient({
    getPatients: async () => [current],
    updatePatient: write,
  });
  const result = await update({
    id: 1,
    changes: { familyName: "Lane", givenName: undefined, sex: undefined },
  });
  const expected = { ...current, familyName: "Lane" };
  expect(result).toStrictEqual(expected);
  expect(write).toHaveBeenCalledExactlyOnceWith(expected, undefined);
});
