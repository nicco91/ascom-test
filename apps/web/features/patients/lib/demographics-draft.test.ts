import { test, expect } from "vitest";
import { changedFields } from "@ascom/patient-core";
import { draftSchema, toDraft } from "./demographics-draft";

test("round-trips untouched missing, null and unusual fields without changes", () => {
  const record = { id: 1, givenName: null, sex: "X" };
  const draft = toDraft(record);
  expect(draft).toEqual({ familyName: "", givenName: "", sex: "X" });
  const schema = draftSchema(record);
  expect(changedFields(record, schema.parse(draft))).toEqual({});
  expect(schema.safeParse({ ...draft, givenName: "  " }).success).toBe(false);
  expect(
    changedFields(record, schema.parse({ ...draft, givenName: "Alex" })),
  ).toEqual({ givenName: "Alex" });
});
