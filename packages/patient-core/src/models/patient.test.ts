import { expect, test } from "vitest";
import { validatePatient, validatePatients } from "./patient";

test.each([
  {},
  { id: 1.2 },
  { id: 1, birthDate: "2020-02-31T00:00:00" },
  { id: 1, parameters: [{ value: "42" }] },
  { id: 1, parameters: [{ alarm: 1 }] },
])("rejects malformed record %j", (record) => {
  expect(() => validatePatients([record])).toThrow("Invalid patient list.");
});
test("rejects ambiguous identity", () => {
  expect(() => validatePatients([{ id: 1 }, { id: 1 }])).toThrow(
    "Invalid patient list.",
  );
});

test("preserves optional fields, numeric readings and calendar values", () => {
  const patients = [
    {
      id: 1,
      sex: "X",
      familyName: null,
      birthDate: "2002-03-04T00:00:00+02:00",
      parameters: [{ value: 0, alarm: false, name: null }],
    },
    { id: 2 },
  ];
  expect(validatePatients(patients)).toEqual(patients);
});

test("validates a single patient without accepting a collection or exposing invalid data", () => {
  const record = { id: 7, givenName: null, parameters: [{ value: 0 }] };
  expect(validatePatient(record)).toStrictEqual(record);
  expect(() => validatePatient([record])).toThrow(/^Invalid patient\.$/);
  expect(() => validatePatient({ id: "private" })).toThrow(
    /^Invalid patient\.$/,
  );
});
