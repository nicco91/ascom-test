import type { Patient } from "@ascom/patient-core";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@ascom/ui";
import { useDemographics } from "@/features/patients/hooks/use-demographics";
import { PatientDemographics } from "./patient-demographics";
import { ParameterTable } from "./parameter-table";

type PatientDetailsProps = {
  patient: Patient;
  onClose: () => void;
  trigger: HTMLButtonElement;
};

export function PatientDetailsDialog({
  patient,
  onClose,
  trigger,
}: PatientDetailsProps) {
  const form = useDemographics(patient);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        className="flex max-h-[calc(100dvh-1rem)] max-w-[calc(100%-1rem)] flex-col gap-3 overflow-hidden p-4 sm:max-w-2xl sm:p-6 [@media(max-height:500px)]:gap-2 [@media(max-height:500px)]:p-3"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          trigger.focus();
        }}
      >
        <DialogHeader className="shrink-0 text-left">
          <DialogTitle>Patient details</DialogTitle>
          <DialogDescription className="sr-only">
            Edit demographics and review read-only parameters. Changes are not
            saved.
          </DialogDescription>
        </DialogHeader>
        <div className="shrink-0 [@media(max-height:440px)]:max-h-[28dvh] [@media(max-height:440px)]:overflow-y-auto">
          <PatientDemographics form={form} birthDate={patient.birthDate} />
        </div>
        <ParameterTable parameters={patient.parameters} />
        <DialogFooter className="shrink-0">
          <DialogClose asChild>
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
