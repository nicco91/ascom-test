import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Button } from "../../index";

afterEach(cleanup);

it("submits a form only when explicitly requested", () => {
  const submit = vi.fn();
  render(
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <Button>Cancel</Button>
      <Button type="submit">Save</Button>
    </form>,
  );
  screen.getByRole("button", { name: "Cancel" }).click();
  expect(submit).not.toHaveBeenCalled();
  screen.getByRole("button", { name: "Save" }).click();
  expect(submit).toHaveBeenCalledOnce();
});

it("prevents disabled actions", () => {
  const action = vi.fn();
  render(
    <Button disabled onClick={action}>
      Save
    </Button>,
  );
  const button = screen.getByRole("button", { name: "Save" });
  button.click();
  button.focus();
  expect(document.activeElement).not.toBe(button);
  expect(action).not.toHaveBeenCalled();
});

it("preserves link semantics and the child handler", () => {
  const follow = vi.fn();
  render(
    <Button asChild>
      <a href="#help" onClick={follow}>
        Help
      </a>
    </Button>,
  );
  screen.getByRole("link", { name: "Help" }).click();
  expect(follow).toHaveBeenCalledOnce();
  expect(screen.queryByRole("button")).toBeNull();
});

it("exposes a named icon action and forwards its handler", () => {
  const search = vi.fn();
  render(
    <Button size="icon-xs" aria-label="Search" onClick={search}>
      <svg aria-hidden="true" />
    </Button>,
  );
  screen.getByRole("button", { name: "Search" }).click();
  expect(search).toHaveBeenCalledOnce();
});
