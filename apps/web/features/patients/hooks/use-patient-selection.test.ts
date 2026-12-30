import { act, renderHook } from "@testing-library/react";
import { expect, test } from "vitest";
import { usePatientSelection } from "./use-patient-selection";

test("restores focus to a replacement opener, search or empty results after dismissal", () => {
  const patient = { id: 1 };
  const view = renderHook(() => usePatientSelection([patient]));
  const opener = document.createElement("button");
  const search = document.createElement("input");
  const empty = document.createElement("div");
  empty.tabIndex = -1;
  document.body.append(opener, search, empty);
  try {
    act(() => view.result.current.select(patient));
    const { restoreFocus, searchRef, emptyRef, triggers } = view.result.current;
    act(() => view.result.current.select(null));
    searchRef.current = search;
    emptyRef.current = empty;
    triggers.register(patient.id, opener);
    restoreFocus();
    expect(document.activeElement).toBe(opener);
    triggers.register(patient.id, null);
    restoreFocus();
    expect(document.activeElement).toBe(search);
    searchRef.current = null;
    restoreFocus();
    expect(document.activeElement).toBe(empty);
  } finally {
    view.unmount();
    opener.remove();
    search.remove();
    empty.remove();
  }
});
