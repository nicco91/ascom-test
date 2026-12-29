import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Skeleton } from "../../index";
it("keeps decorative placeholders out of the accessibility tree", () => {
  render(
    <>
      <span role="status">Loading</span>
      <Skeleton>
        <img alt="Placeholder" />
      </Skeleton>
      <Skeleton />
    </>,
  );
  expect(screen.getByRole("status").textContent).toBe("Loading");
  expect(screen.queryByRole("img")).toBeNull();
});
