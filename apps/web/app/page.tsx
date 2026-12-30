import { PatientList } from "@/features/patients/components/patient-list";
export default function Page() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 space-y-6 sm:px-8">
      <h1 className="text-2xl font-semibold tracking-tight">
        Patient management
      </h1>
      <PatientList />
    </main>
  );
}
