import { SearchX, Users } from "lucide-react";
export function PatientEmptyState({ emptyList }: { emptyList: boolean }) {
  const EmptyIcon = emptyList ? Users : SearchX;
  return (
    <div
      role="status"
      className="flex md:sticky md:left-4 md:w-[calc(100cqw-2rem)] flex-col items-center gap-1 px-3 py-12 text-center"
    >
      <div className="mb-2 rounded-xl bg-muted p-3 text-muted-foreground">
        <EmptyIcon aria-hidden="true" className="size-6" />
      </div>
      <p className="font-medium">
        {emptyList ? "No patients available." : "No matching patients"}
      </p>
      <p className="text-muted-foreground">
        {emptyList
          ? "Patients will appear here when records are available."
          : "Try a different name or reset the filters."}
      </p>
    </div>
  );
}
