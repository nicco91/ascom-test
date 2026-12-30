import type { Patient } from "@ascom/patient-core";
import {
  Badge,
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
    <section className="flex min-h-32 max-h-[23rem] min-w-0 flex-col gap-3 border-t pt-5 @4xl:flex-1 @4xl:border-t-0 @4xl:border-l @4xl:pt-0 @4xl:pl-8 [@media(max-height:500px)]:min-h-24 [@media(max-height:500px)]:gap-1 [@media(max-height:500px)]:pt-2">
      <h3 className="flex items-center gap-2 text-base font-semibold">
        Parameters <Badge variant="secondary">{parameters?.length ?? 0}</Badge>
      </h3>
      {parameters?.length ? (
        <div className="flex min-h-0 flex-col overflow-hidden rounded-lg border [&>[data-slot=table-container]]:overscroll-contain">
          <Table aria-label="Parameters" className="text-[13px] [&_td]:py-2.5">
            <TableCaption className="sr-only">
              Read-only parameter values and alarm status
            </TableCaption>
            <TableHeader className="sticky top-0 z-10 bg-muted">
              <TableRow>
                <TableHead scope="col">Name</TableHead>
                <TableHead scope="col" className="pr-4 @sm:pr-10 text-right">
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
                  <TableCell className="pr-4 @sm:pr-10 text-right tabular-nums">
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
