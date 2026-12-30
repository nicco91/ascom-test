import { test, expect } from "vitest";
import { matchesName } from "./patient-filter";

test("searches both names in either order without matching unrelated fields", () => {
  const patient = { id: 1, givenName: "Ari", familyName: "Lane", sex: "F" };
  for (const term of ["ari", "LAN", "  la   AR ", "Ari Lane", " "])
    expect(matchesName(patient, term)).toBe(true);
  expect(matchesName(patient, "f")).toBe(false);
  expect(matchesName({ id: 1, familyName: null }, "null")).toBe(false);
});
