import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "../../index";

it("exposes a caption, headings, data and totals inside a focusable scroll area", () => {
  render(
    <Table aria-labelledby="stock">
      <TableCaption id="stock">Stock</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Item</TableHead>
          <TableHead scope="col">Count</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableHead scope="row">Pens</TableHead>
          <TableCell>12</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total</TableCell>
          <TableCell>12</TableCell>
        </TableRow>
      </TableFooter>
    </Table>,
  );
  const area = screen.getByRole("group", { name: "Stock" });
  area.focus();
  expect(document.activeElement).toBe(area);
  const table = within(area).getByRole("table", { name: "Stock" });
  const grid = within(table);
  expect(grid.getByRole("columnheader", { name: "Count" })).toBeTruthy();
  expect(grid.getByRole("rowheader", { name: "Pens" })).toBeTruthy();
  expect(grid.getByRole("row", { name: "Total 12" })).toBeTruthy();
  expect(grid.getAllByRole("cell", { name: "12" })).toHaveLength(2);
});

it("exposes the focusable scroll area separately from the table", () => {
  const ref = { current: null };
  const view = render(<Table aria-label="Inventory" containerRef={ref} />);
  expect(ref.current).toBe(screen.getByRole("group", { name: "Inventory" }));
  view.unmount();
  expect(ref.current).toBeNull();
});
