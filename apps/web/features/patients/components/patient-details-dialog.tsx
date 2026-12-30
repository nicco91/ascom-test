import { HttpError } from "@/lib/http/http-error";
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
  unavailable?: boolean;
  parameters?: Patient["parameters"];
  onClose: () => void;
  trigger: HTMLButtonElement;
};

export function PatientDetailsDialog({
  patient,
  unavailable = false,
  parameters = patient.parameters,
  onClose,
  trigger,
}: PatientDetailsProps) {
  const alarmActive = hasAlarm({ parameters });
  const original = patient;
  const form = useDemographicsForm(original);
  const { isDirty, isValid, isSubmitting } = form.formState;
  const update = useUpdatePatient();
  const missing =
    unavailable ||
    (update.error instanceof HttpError && update.error.code === "not-found");
  const saving = useRef(false);
  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (missing || saving.current || pending) return;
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
  const discarding = useRef(false);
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
        className="@container flex max-h-[min(calc(100%-1rem),calc(100dvh-1rem))] max-w-[calc(100%-1.5rem)] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-[min(58.5rem,calc(100%-3rem))] [&>[data-slot=dialog-close]]:top-4 [&>[data-slot=dialog-close]]:right-4"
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
        <DialogHeader className="shrink-0 border-b px-4 py-5 text-left @4xl:px-7 @4xl:py-6 [@media(max-height:500px)]:py-3">
          <div className="flex flex-wrap items-center gap-2 pr-7">
            <DialogTitle className="text-xl tracking-tight @4xl:text-[22px]">
              Patient details
            </DialogTitle>
            {alarmActive && <AlarmIndicator active />}
          </div>
          <DialogDescription className="sr-only">
            {alarmActive && "At least one parameter has an active alarm. "}
            Edit demographics and review read-only parameters.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex min-h-0 flex-col">
          <div className="flex min-h-0 flex-col gap-5 px-4 py-5 @4xl:flex-row @4xl:gap-8 @4xl:p-7 [@media(max-height:500px)]:gap-2 [@media(max-height:500px)]:py-2">
            <div className="-m-1.5 min-h-16 max-h-[42dvh] min-w-0 overflow-y-auto overscroll-contain p-1.5 @4xl:w-[calc(36%+0.75rem)] @4xl:max-h-none @4xl:shrink-0 [@media(max-height:440px)]:max-h-[28dvh]">
              <h3 className="mb-5 hidden text-base font-semibold @4xl:block">
                Demographics
              </h3>
              <PatientDemographics form={form} birthDate={patient.birthDate} />
            </div>
            <ParameterTable parameters={parameters} />
          </div>
          {(missing || update.isError) && (
            <p
              role="alert"
              className="shrink-0 px-4 pb-2 text-sm text-destructive @4xl:px-7"
            >
              {missing
                ? "This patient is no longer available. Your draft cannot be saved."
                : "Unable to save changes. Please try again."}
            </p>
          )}
          <DialogFooter className="shrink-0 flex-row justify-end border-t bg-muted/40 px-4 py-4 @4xl:px-7 [@media(max-height:500px)]:py-2 [&>button]:flex-1 @sm:[&>button]:flex-initial">
            <DialogClose asChild>
              <Button disabled={pending} type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={missing || !isDirty || !isValid || pending}
            >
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
              if (!discarding.current) form.setFocus("familyName");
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
              <AlertDialogAction
                variant="destructive"
                onClick={() => {
                  discarding.current = true;
                  onClose();
                }}
              >
                Discard changes
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DialogContent>
    </Dialog>
  );
}
