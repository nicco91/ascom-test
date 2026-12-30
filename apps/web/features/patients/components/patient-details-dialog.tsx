import { hasAlarm } from "@/features/patients/lib/patient-display";
import { AlarmIndicator } from "./alarm-indicator";
import { type SubmitEvent, useRef, useState } from "react";
import {
  changedFields,
  patientUpdate,
  type Patient,
} from "@ascom/patient-core";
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
  Spinner,
  toast,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@ascom/ui";
import { useUpdatePatient } from "@/features/patients/hooks/use-update-patient";
import { useDemographicsForm } from "@/features/patients/hooks/use-demographics-form";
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
  const alarmActive = hasAlarm(patient);
  const [original] = useState(patient);
  const form = useDemographicsForm(original);
  const { isDirty, isValid, isSubmitting } = form.formState;
  const update = useUpdatePatient();
  const saving = useRef(false);
  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving.current || pending) return;
    saving.current = true;
    try {
      await form.handleSubmit(async (draft) => {
        const input = patientUpdate.safeParse({
          id: original.id,
          changes: changedFields(original, draft),
        });
        if (!input.success) return;
        try {
          await update.mutateAsync(input.data);
        } catch {
          // The mutation exposes the error until the next attempt.
          return;
        }
        toast.success("Changes saved.");
        onClose();
      })();
    } finally {
      saving.current = false;
    }
  }
  const pending = isSubmitting || update.isPending;
  const [confirming, setConfirming] = useState(false);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (open || pending) return;
        if (Object.keys(changedFields(original, form.getValues())).length)
          setConfirming(true);
        else onClose();
      }}
    >
      <DialogContent
        showCloseButton={!pending}
        className="flex max-h-[min(calc(100%-1rem),calc(100dvh-1rem))] max-w-[calc(100%-1rem)] flex-col gap-3 overflow-hidden p-4 sm:max-w-2xl sm:p-4 [@media(max-height:500px)]:gap-2 [@media(max-height:500px)]:p-3"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          requestAnimationFrame(() => {
            if (trigger.isConnected) trigger.focus();
            else
              (
                document.querySelector<HTMLElement>(
                  '[role="group"][aria-label="Patients"]',
                ) ??
                document.querySelector<HTMLInputElement>(
                  'input[name="patient-search"]',
                )
              )?.focus();
          });
        }}
      >
        <DialogHeader className="shrink-0 text-left">
          <div className="flex flex-wrap items-center gap-2 pr-7">
            <DialogTitle>Patient details</DialogTitle>
            {alarmActive && <AlarmIndicator active />}
          </div>
          <DialogDescription className="sr-only">
            {alarmActive && "At least one parameter has an active alarm. "}
            Edit demographics and review read-only parameters.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={submit}
          className="flex min-h-0 flex-col gap-3 [@media(max-height:500px)]:gap-2"
        >
          <div className="max-h-[42dvh] min-h-16 overflow-y-auto overscroll-contain p-1 [@media(max-height:440px)]:max-h-[28dvh]">
            <PatientDemographics form={form} birthDate={patient.birthDate} />
          </div>
          <ParameterTable parameters={patient.parameters} />
          {update.isError && (
            <p role="alert" className="shrink-0 text-sm text-destructive">
              Unable to save changes. Please try again.
            </p>
          )}
          <DialogFooter className="shrink-0 flex-row justify-end">
            <DialogClose asChild>
              <Button disabled={pending} type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={!isDirty || !isValid || pending}>
              {pending ? (
                <>
                  <Spinner aria-hidden="true" />
                  Saving…
                </>
              ) : (
                "Save changes"
              )}
            </Button>
          </DialogFooter>
        </form>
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
