import { useQueryClient } from "@tanstack/react-query";
import { renderHook } from "@testing-library/react";
import { expect, test } from "vitest";
import { QueryProvider } from "./query-provider";

test("preserves the query cache across renders and isolates new roots", () => {
  const first = renderHook(() => useQueryClient(), { wrapper: QueryProvider });
  const client = first.result.current;
  first.rerender();
  expect(first.result.current).toBe(client);
  const second = renderHook(() => useQueryClient(), { wrapper: QueryProvider });
  expect(second.result.current).not.toBe(client);
});
