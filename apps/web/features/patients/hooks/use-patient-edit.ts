import { HttpError } from "@/lib/http/http-error";
import { type SubmitEvent, useRef, useState } from "react";
import {
  changedFields,
  patientUpdate,
  type Patient,
} from "@ascom/patient-core";
import { toast } from "@ascom/ui";
import { useUpdatePatient } from "./use-update-patient";
import { useDemographicsForm } from "./use-demographics-form";

export function usePatientEdit(
  original: Patient,
  unavailable: boolean,
  onClose: () => void,
) {
  const form = useDemographicsForm(original);
  const { isDirty, isValid, isSubmitting } = form.formState;
  const update = useUpdatePatient();
  const missing =
    unavailable ||
    (update.error instanceof HttpError && update.error.code === "not-found");
  const saving = useRef(false);
  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSave || saving.current) return;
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

  const canSave = !missing && isDirty && isValid && !pending && !confirming;
  function requestClose() {
    if (pending || saving.current) return;
    // Read synchronously so immediate dismissal cannot outrun async validation.
    if (Object.keys(changedFields(original, form.getValues())).length)
      setConfirming(true);
    else onClose();
  }
  return {
    form,
    canSave,
    pending,
    submit,
    missing,
    saveError: update.error,
    confirming,
    setConfirming,
    requestClose,
  };
}
