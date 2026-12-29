import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@ascom/ui";

export default { title: "Molecules/Table", component: Table } satisfies Meta<
  typeof Table
>;

const items = [
  { name: "Notebooks", location: "North warehouse", count: 18 },
  { name: "Pencils", location: "West warehouse", count: 24 },
];

function inventory(rows: typeof items) {
  return (
    <Table aria-labelledby="inventory-title">
      <TableCaption
        id="inventory-title"
        className={rows.length === 0 ? "sr-only" : undefined}
      >
        Inventory by location
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Item</TableHead>
          <TableHead scope="col">Location</TableHead>
          <TableHead scope="col" className="text-right">
            Units available
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length ? (
          rows.map((row) => (
            <TableRow key={row.name}>
              <TableHead scope="row">{row.name}</TableHead>
              <TableCell>{row.location}</TableCell>
              <TableCell className="text-right">{row.count}</TableCell>
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell
              colSpan={3}
              className="text-center text-muted-foreground"
            >
              No items found
            </TableCell>
          </TableRow>
        )}
      </TableBody>
      {rows.length > 0 && (
        <TableFooter>
          <TableRow>
            <TableCell colSpan={2}>Total</TableCell>
            <TableCell className="text-right">
              {rows.reduce((total, row) => total + row.count, 0)}
            </TableCell>
          </TableRow>
        </TableFooter>
      )}
    </Table>
  );
}
export const Default: StoryObj = { render: () => inventory(items) };
export const Empty: StoryObj = { render: () => inventory([]) };
export const Narrow: StoryObj = {
  render: () => <div className="max-w-64">{inventory(items)}</div>,
};
