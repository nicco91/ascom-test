import type { Patient } from "@ascom/patient-core";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@ascom/ui";
import { AlarmIndicator } from "./alarm-indicator";

export function ParameterTable({
  parameters,
}: {
  parameters: Patient["parameters"];
}) {
  return (
    <section className="flex min-h-24 max-h-96 min-w-0 flex-col gap-2">
      <h3 className="text-sm font-semibold">
        Parameters ({parameters?.length ?? 0})
      </h3>
      {parameters?.length ? (
        <div className="flex min-h-0 flex-col overflow-hidden rounded-lg border [&>[data-slot=table-container]]:overscroll-contain">
          <Table aria-label="Parameters">
            <TableCaption className="sr-only">
              Read-only parameter values and alarm status
            </TableCaption>
            <TableHeader className="sticky top-0 z-10 bg-muted">
              <TableRow>
                <TableHead scope="col">Name</TableHead>
                <TableHead scope="col" className="pr-6 sm:pr-10 text-right">
                  Value
                </TableHead>
                <TableHead scope="col">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {parameters.map((parameter, index) => (
                <TableRow key={index}>
                  <TableCell className="whitespace-normal wrap-anywhere">
                    {parameter.name ?? "—"}
                  </TableCell>
                  <TableCell className="pr-6 sm:pr-10 text-right tabular-nums">
                    {parameter.value ?? "—"}
                  </TableCell>
                  <TableCell>
                    <AlarmIndicator active={parameter.alarm === true} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <p className="rounded-lg border p-4 text-center text-sm text-muted-foreground">
          No parameters available.
        </p>
      )}
    </section>
  );
}
