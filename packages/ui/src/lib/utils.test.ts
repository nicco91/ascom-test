import { expect, it } from "vitest";
import { cn } from "./utils";

it("keeps conditional classes and lets consumers override spacing", () => {
  expect(cn("flex p-2", { hidden: false, "items-center": true }, "p-4")).toBe(
    "flex items-center p-4",
  );
});
