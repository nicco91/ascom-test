import { useId } from "react";
import { Controller } from "react-hook-form";
import {
  Input,
  Label,
  Select,
  SelectTrigger,
  SelectValue,
  SelectItem,
  SelectContent,
} from "@ascom/ui";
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
  const originalSex = form.formState.defaultValues?.sex;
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
        <Label htmlFor={id + "-sex"}>Sex</Label>
        <Controller
          control={form.control}
          name="sex"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger
                id={id + "-sex"}
                className="w-full min-w-0"
                ref={field.ref}
                onBlur={field.onBlur}
              >
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                {originalSex && originalSex !== "M" && originalSex !== "F" && (
                  <SelectItem value={originalSex}>{originalSex}</SelectItem>
                )}
                <SelectItem value="M">Male</SelectItem>
                <SelectItem value="F">Female</SelectItem>
              </SelectContent>
            </Select>
          )}
        />
      </div>
      <div className="grid gap-1.5 text-sm">
        <span className="font-medium">Birth date</span>
        <span className="flex min-h-9 items-center tabular-nums">
          {formatBirthDate(birthDate)}
        </span>
      </div>
    </div>
  );
}
