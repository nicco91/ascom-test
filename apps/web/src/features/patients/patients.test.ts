import { expect, test } from "vitest";
import { parsePatients } from "./patients";

test("keeps the original nullable record and calendar timestamp", () => {
  const record = {
    id: 1,
    sex: "X",
    givenName: null,
    birthDate: "2001-02-03T00:00:00",
    parameters: null,
  };
  expect(parsePatients([record])).toEqual([
    { ...record, parameters: [], original: record },
  ]);
});
test.each([
  {},
  { id: 1.2 },
  { id: 1, birthDate: "2020-02-31T00:00:00" },
  { id: 1, parameters: [{ value: "42" }] },
  { id: 1, parameters: [{ alarm: 1 }] },
])("rejects malformed record %j", (record) => {
  expect(() => parsePatients([record])).toThrow("Invalid patient list.");
});
test("rejects ambiguous identity", () => {
  expect(() => parsePatients([{ id: 1 }, { id: 1 }])).toThrow(
    "Invalid patient list.",
  );
});
