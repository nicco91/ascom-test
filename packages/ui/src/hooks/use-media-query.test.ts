import { act, renderHook } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { useMediaQuery } from "./use-media-query";

afterEach(() => {
  vi.unstubAllGlobals();
});

test("tracks the active query and unsubscribes on change and unmount", () => {
  const media = Object.assign(new EventTarget(), { matches: false });
  const remove = vi.spyOn(media, "removeEventListener");
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => media),
  );
  const view = renderHook((query: string) => useMediaQuery(query), {
    initialProps: "(width < 48rem)",
  });
  expect(view.result.current).toBe(false);
  act(() => {
    media.matches = true;
    media.dispatchEvent(new Event("change"));
  });
  expect(view.result.current).toBe(true);
  view.rerender("(width < 32rem)");
  expect(remove).toHaveBeenCalledOnce();
  view.unmount();
  expect(remove).toHaveBeenCalledTimes(2);
});
