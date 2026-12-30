import { test, expect } from "vitest";
import { formatBirthDate, parameterCount, hasAlarm } from "./patient-display";

test("keeps the original calendar day across offsets", () => {
  for (const time of ["00:00:00+12:00", "23:59:59-08:00", "00:00:00"])
    expect(formatBirthDate("2000-02-29T" + time)).toBe("29 Feb 2000");
  expect(formatBirthDate(undefined)).toBe("—");
});
test("handles absent readings and counts every parameter", () => {
  for (const parameters of [undefined, null, [], [{ alarm: false }, {}]]) {
    const patient = { id: 1, parameters };
    expect(parameterCount(patient)).toBe(parameters?.length ?? 0);
    expect(hasAlarm(patient)).toBe(false);
  }
  const patient = {
    id: 2,
    parameters: [{ alarm: false }, { alarm: true }, { alarm: true }],
  };
  expect(parameterCount(patient)).toBe(3);
  expect(hasAlarm(patient)).toBe(true);
});
