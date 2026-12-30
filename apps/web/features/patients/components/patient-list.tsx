"use client";
import {
  Button,
  Skeleton,
  Alert,
  AlertTitle,
  AlertDescription,
} from "@ascom/ui";
import { usePatients } from "@/features/patients/hooks/use-patients";
import { PatientTable } from "./patient-table";

export function PatientList() {
  const query = usePatients();
  if (query.isPending)
    return (
      <div role="status" className="space-y-3">
        <span className="sr-only">Loading patients</span>
        {[1, 2, 3, 4].map((key) => (
          <Skeleton key={key} className="h-11 w-full" />
        ))}
      </div>
    );
  if (query.isLoadingError)
    return (
      <Alert variant="destructive">
        <AlertTitle>Unable to load patients</AlertTitle>
        <AlertDescription>
          Check your connection and try again.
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
