import { useId } from "react";
import { Controller } from "react-hook-form";
import { Input, Label, RadioGroup, RadioGroupItem } from "@ascom/ui";
import type { useDemographics } from "@/features/patients/hooks/use-demographics";
import { formatBirthDate } from "@/features/patients/lib/patient-display";

export function PatientDemographics({
  form,
  birthDate,
}: {
  form: ReturnType<typeof useDemographics>;
  birthDate: string | undefined;
}) {
  const id = useId();

  return (
    <div className="grid min-w-0 grid-cols-2 gap-3 sm:gap-4">
      <div className="grid gap-1.5">
        <Label htmlFor={id + "-family"}>Family name</Label>
        <Input
          id={id + "-family"}
          autoComplete="off"
          {...form.register("familyName")}
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor={id + "-given"}>Given name</Label>
        <Input
          id={id + "-given"}
          autoComplete="off"
          {...form.register("givenName")}
        />
      </div>
      <div className="grid min-w-0 gap-1.5">
        <span id={id + "-sex"} className="text-sm font-medium">
          Sex
        </span>
        <Controller
          control={form.control}
          name="sex"
          render={({ field }) => (
            <RadioGroup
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
