import { screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";

beforeEach(() => {
  vi.resetModules();
});

test("reports a missing application root", async () => {
  await expect(import("./main")).rejects.toThrow("Missing application root");
});

test("mounts the application in the page root", async () => {
  const root = document.createElement("div");
  root.id = "root";
  document.body.append(root);
  await import("./main");
  expect(root.contains(await screen.findByRole("main"))).toBe(true);
  root.remove();
});
