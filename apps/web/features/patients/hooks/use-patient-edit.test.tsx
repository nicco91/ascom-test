import { act, renderHook, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { QueryProvider } from "@/app/query-provider";
import { usePatientEdit } from "./use-patient-edit";

test("requires confirmation for a dirty draft and closes directly after restoring its original value", async () => {
  const close = vi.fn();
  const patient = { id: 1, familyName: "Vale" };
  const { result, unmount } = renderHook(
    () => usePatientEdit(patient, false, close),
    { wrapper: QueryProvider },
  );
  async function change(value: string) {
    await act(async () =>
      result.current.form.setValue("familyName", value, {
        shouldDirty: true,
        shouldValidate: true,
      }),
    );
  }
  await change("Lane");
  await waitFor(() => expect(result.current.canSave).toBe(true));
  act(() => result.current.requestClose());
  expect(result.current.confirming).toBe(true);
  expect(close).not.toHaveBeenCalled();
  act(() => result.current.setConfirming(false));
  await change("Vale");
  expect(result.current.canSave).toBe(false);
  act(() => result.current.requestClose());
  expect(close).toHaveBeenCalledOnce();
  unmount();
});
