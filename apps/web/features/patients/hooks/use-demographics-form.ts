import type { Patient } from "@ascom/patient-core";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  draftSchema,
  toDraft,
} from "@/features/patients/lib/demographics-draft";

export function useDemographicsForm(patient: Patient) {
  return useForm({
    mode: "onChange",
    resolver: zodResolver(draftSchema(patient)),
    defaultValues: toDraft(patient),
  });
}
