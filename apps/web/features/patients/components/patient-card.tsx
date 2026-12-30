import type { Patient } from "@ascom/patient-core";
import { Card } from "@ascom/ui";
import { ChevronRight } from "lucide-react";
import {
  formatBirthDate,
  formatSex,
  patientName,
  parameterCount,
  hasAlarm,
} from "@/features/patients/lib/patient-display";
import { AlarmIndicator } from "./alarm-indicator";

export function PatientCard({
  patient,
  onOpen,
  triggerRef,
}: {
  patient: Patient;
  onOpen: () => void;
  triggerRef?: React.Ref<HTMLButtonElement>;
}) {
  const count = parameterCount(patient);
  const name = patientName(patient);
  const alarm = hasAlarm(patient);
  return (
    <Card className="py-0 shadow-xs transition-colors hover:border-ring">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-label={`View details for ${name}`}
        aria-describedby={`summary-${patient.id}`}
        onClick={onOpen}
        className="block w-full cursor-pointer rounded-xl p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="flex items-center gap-2">
          <span className="mr-auto min-w-0 font-semibold wrap-anywhere">
            {name}
          </span>
          {alarm && <AlarmIndicator active />}
          <ChevronRight
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
        </span>
        <span
          id={`summary-${patient.id}`}
          className="mt-2.5 flex flex-wrap items-center gap-y-1 text-[13px] text-muted-foreground tabular-nums"
        >
          <span className="sr-only">{alarm ? "Alarm." : "No alarm."}</span>
          <span className="max-w-full pr-2 wrap-anywhere">
            {formatSex(patient.sex)}
          </span>
          <span className="border-l px-2">
            <span className="sr-only">Birth date </span>
            {formatBirthDate(patient.birthDate)}
          </span>
          <span className="border-l pl-2">
            {count} {count === 1 ? "parameter" : "parameters"}
          </span>
        </span>
      </button>
    </Card>
  );
}
