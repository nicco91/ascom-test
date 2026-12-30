import { UsersRound } from "lucide-react";
import { PatientList } from "@/features/patients/components/patient-list";
export default function Page() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-6 space-y-5 md:space-y-7 md:px-8 md:py-9">
      <h1 className="flex items-center gap-3 text-2xl md:text-3xl font-semibold tracking-tight">
        <UsersRound aria-hidden="true" className="size-6 md:size-8" />
        Patient management
      </h1>
      <PatientList />
    </main>
  );
}
