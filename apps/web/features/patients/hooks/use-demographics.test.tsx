import { renderHook, act } from "@testing-library/react";
import { expect, test } from "vitest";
import { useDemographics } from "./use-demographics";

test("keeps unfamiliar codes while editing a draft", async () => {
  const patient = { id: 1, sex: "X", givenName: null };
  const { result } = renderHook(() => useDemographics(patient));
  await act(async () => {
    result.current.setValue("givenName", "Ari");
    expect(await result.current.trigger()).toBe(true);
  });
  expect(result.current.getValues()).toEqual({
    familyName: "",
    givenName: "Ari",
    sex: "X",
  });
  expect(patient.givenName).toBeNull();
});
