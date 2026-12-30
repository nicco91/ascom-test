"use client";
import {
  Button,
  Skeleton,
  Alert,
  AlertTitle,
  AlertDescription,
} from "@ascom/ui";
import { PatientApiError } from "@/features/patients/api/patients-client";
import { usePatients } from "@/features/patients/hooks/use-patients";
import { PatientTable } from "./patient-table";

export function PatientList() {
  const query = usePatients();
  if (query.isPending)
    return (
      <div
        role="status"
        className="space-y-4 md:space-y-0 md:rounded-xl md:border md:bg-card"
      >
        <span className="sr-only">Loading patients…</span>
        <div className="flex gap-3 md:p-5">
          <Skeleton className="h-11 max-w-[30rem] flex-1 md:h-10" />
          <Skeleton className="size-11 md:ml-auto md:h-10 md:w-40" />
          <Skeleton className="hidden h-10 w-28 md:block" />
        </div>
        <div className="space-y-3 pb-3">
          <Skeleton className="hidden h-10 rounded-none md:block" />
          {[1, 2, 3, 4].map((key) => (
            <div
              key={key}
              className="grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-6 md:gap-6 md:rounded-none md:border-0 md:py-2"
            >
              {[1, 2, 3, 4, 5, 6].map((column) => (
                <Skeleton
                  key={column}
                  className="h-5 w-3/4 max-md:nth-[n+3]:hidden"
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  if (query.isLoadingError)
    return (
      <Alert variant="destructive">
        <AlertTitle>Unable to load patients</AlertTitle>
        <AlertDescription>
          {query.error instanceof PatientApiError &&
          query.error.code === "configuration"
            ? "Patient access is not configured. Set the server credentials and restart the app."
            : "Check your connection and try again."}
          <Button variant="outline" onClick={() => void query.refetch()}>
            Try again
          </Button>
        </AlertDescription>
      </Alert>
    );
  return (
    <>
      {query.isRefetchError && (
        <Alert variant="destructive">
          <AlertTitle>Unable to refresh patients</AlertTitle>
          <AlertDescription>
            Showing the last available data.
            <Button
              type="button"
              variant="outline"
              disabled={query.isFetching}
              onClick={() => void query.refetch()}
            >
              Retry refresh
            </Button>
          </AlertDescription>
        </Alert>
      )}
      <PatientTable patients={query.data} />
    </>
  );
}
