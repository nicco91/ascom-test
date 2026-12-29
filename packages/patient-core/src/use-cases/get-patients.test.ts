import { expect, test, vi } from "vitest";
import { createGetPatients } from "./get-patients";

test("loads patients through the supplied repository and forwards cancellation", async () => {
  const patients = [{ id: 1, parameters: null }];
  const repository = { getPatients: vi.fn().mockResolvedValue(patients) };
  const getPatients = createGetPatients(repository);
  const { signal } = new AbortController();
  expect(await getPatients(signal)).toEqual(patients);
  expect(repository.getPatients).toHaveBeenCalledExactlyOnceWith(signal);
});

test("propagates a read failure without retrying", async () => {
  const failure = new Error("Read failed");
  const repository = { getPatients: vi.fn().mockRejectedValue(failure) };
  await expect(createGetPatients(repository)()).rejects.toBe(failure);
  expect(repository.getPatients).toHaveBeenCalledTimes(1);
});
