import { useState } from "react";
import type { Patient } from "@ascom/patient-core";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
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
  const { isDirty } = form.formState;
  const [confirming, setConfirming] = useState(false);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (open) return;
        if (isDirty) setConfirming(true);
        else onClose();
      }}
    >
      <DialogContent
        className="flex max-h-[calc(100dvh-1rem)] max-w-[calc(100%-1rem)] flex-col gap-3 overflow-hidden p-4 sm:max-w-2xl sm:p-6 [@media(max-height:500px)]:gap-2 [@media(max-height:500px)]:p-3"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          requestAnimationFrame(() => trigger.focus());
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
        <AlertDialog open={confirming} onOpenChange={setConfirming}>
          <AlertDialogContent
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              form.setFocus("familyName");
            }}
          >
            <AlertDialogHeader>
              <AlertDialogTitle>Discard changes?</AlertDialogTitle>
              <AlertDialogDescription>
                Your changes to this patient will be lost.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep editing</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={onClose}>
                Discard changes
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DialogContent>
    </Dialog>
  );
}
