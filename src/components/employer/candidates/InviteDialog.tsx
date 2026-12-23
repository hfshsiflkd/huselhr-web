"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { FormFailureNotice } from "@/components/pages/FormFailureNotice";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import type { EmployerApplication } from "@/lib/api/schema";
import { INTERVIEW_DEFAULTS, interviewSchema, toInterviewBody, toLocalInput, type InterviewBody, type InterviewValues } from "@/lib/forms/interview";
import { applyServerErrors, type FormFailure } from "@/lib/forms/serverErrors";
import { InterviewFormatFields } from "./InterviewFields";
import c from "./candidates.module.css";

const FORM_ID = "interview-form";
const FIELDS = ["at", "format", "address"] as const;
const ALIASES = { "interview.at": "at", "interview.format": "format", "interview.address": "address" } as const;

/** «Ярилцлагад урих»: цаг, хэлбэр, хаяг. Шат «Ярилцлага» болно. */
export function InviteDialog({
  interview,
  onSubmit,
  onClose,
}: {
  interview: EmployerApplication["interview"];
  onSubmit: (interview: InterviewBody) => Promise<unknown>;
  onClose: () => void;
}) {
  const [failure, setFailure] = useState<FormFailure | null>(null);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<InterviewValues>({
    resolver: zodResolver(interviewSchema),
    defaultValues: interview ? { at: toLocalInput(interview.at), format: interview.format, address: interview.address ?? "" } : INTERVIEW_DEFAULTS,
  });
  const format = useWatch({ control, name: "format" });
  const submit = handleSubmit(async (values) => {
    setFailure(null);
    try {
      await onSubmit(toInterviewBody(values));
    } catch (error) {
      setFailure(applyServerErrors(error, setError, FIELDS, undefined, ALIASES));
      return;
    }
    onClose();
  });
  return (
    <Dialog.Root open onOpenChange={(open) => !open && !isSubmitting && onClose()}>
      <Dialog.Content title={interview ? "Ярилцлагын цаг өөрчлөх" : "Ярилцлагад урих"}>
        <Dialog.Body>
          <Dialog.Description>Горилогчид ярилцлагын цаг, хэлбэрийг мэдэгдэнэ.</Dialog.Description>
          <form id={FORM_ID} noValidate className={c.fields} onSubmit={submit}>
            <FormFailureNotice failure={failure} />
            <Input label="Ярилцлагын цаг" required type="datetime-local" error={errors.at?.message} {...register("at")} />
            <InterviewFormatFields register={register} errors={errors} format={format} />
          </form>
        </Dialog.Body>
        <Dialog.Footer>
          <Button variant="sec" disabled={isSubmitting} onClick={onClose}>
            Болих
          </Button>
          <Button type="submit" form={FORM_ID} loading={isSubmitting}>
            {interview ? "Хадгалах" : "Урих"}
          </Button>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  );
}
