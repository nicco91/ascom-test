import { useId } from "react";
import { Controller } from "react-hook-form";
import { Input, Label, RadioGroup, RadioGroupItem } from "@ascom/ui";
import type { useDemographicsForm } from "@/features/patients/hooks/use-demographics-form";
import { formatBirthDate } from "@/features/patients/lib/patient-display";

export function PatientDemographics({
  form,
  birthDate,
}: {
  form: ReturnType<typeof useDemographicsForm>;
  birthDate: string | undefined;
}) {
  const id = useId();
  const { errors, isSubmitting } = form.formState;

  return (
    <div className="grid min-w-0 grid-cols-2 gap-3 sm:gap-4">
      {(["familyName", "givenName"] as const).map((key) => {
        const error = errors[key];
        const fieldId = id + key;
        return (
          <div key={key} className="grid content-start gap-1.5">
            <Label htmlFor={fieldId}>
              {key === "familyName" ? "Family name" : "Given name"}
            </Label>
            <Input
              id={fieldId}
              autoComplete="off"
              readOnly={isSubmitting}
              aria-invalid={!!error}
              aria-describedby={error ? fieldId + "-error" : undefined}
              {...form.register(key)}
            />
            {error && (
              <span
                id={fieldId + "-error"}
                role="alert"
                className="text-sm text-destructive"
              >
                {error.message}
              </span>
            )}
          </div>
        );
      })}
      <div className="grid min-w-0 gap-1.5">
        <span id={id + "-sex"} className="text-sm font-medium">
          Sex
        </span>
        <Controller
          control={form.control}
          name="sex"
          render={({ field }) => (
            <RadioGroup
              disabled={isSubmitting}
              aria-labelledby={id + "-sex"}
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
              orientation="horizontal"
              className="flex min-h-9 flex-wrap items-center gap-x-3 gap-y-1 sm:gap-x-5"
            >
              <Label className="min-h-6 cursor-pointer gap-1.5 font-normal">
                <RadioGroupItem value="M" />
                Male
              </Label>
              <Label className="min-h-6 cursor-pointer gap-1.5 font-normal">
                <RadioGroupItem value="F" />
                Female
              </Label>
              {field.value && field.value !== "M" && field.value !== "F" && (
                <span className="w-full text-sm wrap-anywhere text-muted-foreground">
                  Current value: {field.value}
                </span>
              )}
            </RadioGroup>
          )}
        />
      </div>
      <div className="grid content-start gap-1.5 text-sm">
        <span className="font-medium">Birth date</span>
        <span className="flex min-h-9 items-center tabular-nums">
          {formatBirthDate(birthDate)}
        </span>
      </div>
    </div>
  );
}
