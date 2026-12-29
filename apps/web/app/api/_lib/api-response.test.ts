// @vitest-environment node
import { expect, test } from "vitest";
import { upstreamError } from "./api-response";

test("does not misclassify application faults as an upstream failure", () => {
  const fault = new Error("Unexpected application fault");
  expect(() => upstreamError(fault)).toThrow(fault);
});
