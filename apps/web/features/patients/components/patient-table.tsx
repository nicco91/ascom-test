import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { ReactNode } from "react";
import type { Patient } from "@ascom/patient-core";
import {
  Button,
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableCaption,
} from "@ascom/ui";
import {
  flexRender,
  type Column,
  type Table as TableModel,
} from "@tanstack/react-table";
function columnClassName(column: Column<Patient>) {
  const className = column.columnDef.meta?.className;
  return typeof className === "function" ? className(column) : className;
}

type PatientTableProps = {
  containerRef?: React.Ref<HTMLDivElement>;
  table: TableModel<Patient>;
  emptyState: ReactNode;
  onOpen: (patient: Patient) => void;
};
export function PatientTable({
  table,
  emptyState,
  onOpen,
  containerRef,
}: PatientTableProps) {
  const rows = table.getRowModel().rows;
  const emptyList = table.options.data.length === 0;
  return (
    <div className="@container overflow-hidden">
      <Table
        containerRef={containerRef}
        aria-label="Patients"
        className="[&_td]:px-5 [&_td]:py-4 [&_th]:h-11 [&_th]:px-5"
      >
        <TableCaption className="sr-only">
          Patient demographics and parameter alarms
        </TableCaption>
        <TableHeader className="bg-muted">
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id}>
              {group.headers.map((header) => {
                const label = flexRender(
                  header.column.columnDef.header,
                  header.getContext(),
                );
                const direction = header.column.getIsSorted();
                const Icon =
                  direction === "asc"
                    ? ArrowUp
                    : direction === "desc"
                      ? ArrowDown
                      : ArrowUpDown;
                return (
                  <TableHead
                    scope="col"
                    aria-sort={
                      direction === "asc"
                        ? "ascending"
                        : direction === "desc"
                          ? "descending"
                          : undefined
                    }
                    className={columnClassName(header.column)}
                    key={header.id}
                  >
                    {header.column.getCanSort() ? (
                      <Button
                        type="button"
                        disabled={emptyList}
                        size="sm"
                        variant="ghost"
                        className="-mx-2"
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {label}
                        <Icon
                          aria-hidden="true"
                          className="size-3.5 text-muted-foreground"
                        />
                      </Button>
                    ) : (
                      label
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell
                colSpan={table.getVisibleLeafColumns().length}
                className="whitespace-normal"
              >
                {emptyState}
              </TableCell>
            </TableRow>
          )}
          {rows.map((row) => (
            <TableRow
              key={row.id}
              className="cursor-pointer focus-within:bg-muted"
              onClick={() => onOpen(row.original)}
            >
              {row.getVisibleCells().map((cell) => (
                <TableCell
                  key={cell.id}
                  className={columnClassName(cell.column)}
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
