"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X } from "lucide-react";
import { useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { FormFailureNotice } from "@/components/pages/FormFailureNotice";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { IconButton } from "@/components/ui/IconButton";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";
import { ApiError } from "@/lib/api/errors";
import { useEmployerJobs, useSendOffer } from "@/lib/api/queries/employer";
import { MAX_SLOTS, OFFER_DEFAULTS, OFFER_MESSAGE_MAX, offerSchema, toOfferBody, type OfferValues } from "@/lib/forms/interview";
import { applyServerErrors, type FormFailure } from "@/lib/forms/serverErrors";
import { InterviewFormatFields } from "./InterviewFields";
import c from "./candidates.module.css";

const FORM_ID = "offer-form";
const FIELDS = ["jobId", "message", "format", "address", "slots.0.at", "respondBy"] as const;
const ALIASES = { interviewFormat: "format", proposedSlots: "slots.0.at" } as const;

/** «Санал илгээх» (OfferInput): нэр нь нуугдсан горилогчийг ярилцлагад урина. */
export function OfferDialog({ candidateId, title, onClose }: { candidateId: string; title: string; onClose: () => void }) {
  const jobs = useEmployerJobs({ status: "open", pageSize: 50 });
  const send = useSendOffer(candidateId);
  const toast = useToast();
  const [failure, setFailure] = useState<FormFailure | null>(null);
  const [conflict, setConflict] = useState("");
  const {
    register,
    control,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<OfferValues>({ resolver: zodResolver(offerSchema), defaultValues: OFFER_DEFAULTS });
  const slots = useFieldArray({ control, name: "slots" });
  const format = useWatch({ control, name: "format" });
  const submit = handleSubmit(async (values) => {
    setFailure(null);
    setConflict("");
    try {
      await send.mutateAsync(toOfferBody(values));
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) setConflict(error.message);
      else setFailure(applyServerErrors(error, setError, FIELDS, undefined, ALIASES));
      return;
    }
    toast.show({ text: "Санал илгээгдлээ" });
    onClose();
  });
  return (
    <Dialog.Root open onOpenChange={(open) => !open && !isSubmitting && onClose()}>
      <Dialog.Content title="Санал илгээх" size="lg">
        <Dialog.Body>
          <Dialog.Description>{title} · Горилогч зөвшөөрсний дараа нэр, утас, CV харагдана.</Dialog.Description>
          <form id={FORM_ID} noValidate className={c.fields} onSubmit={submit}>
            <FormFailureNotice failure={failure} />
            {conflict && (
              <Notice role="alert" tone="bad">
                {conflict}
              </Notice>
            )}
            <Select
              label="Зар"
              optional
              busy={jobs.isPending}
              hint={jobs.isError ? "Зарын жагсаалт ачаалагдсангүй. Зар сонгохгүйгээр илгээж болно." : undefined}
              error={errors.jobId?.message}
              {...register("jobId")}
            >
              <option value="">Зар сонгохгүй</option>
              {jobs.data?.items.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title}
                </option>
              ))}
            </Select>
            <Textarea
              label="Саналын текст"
              required
              rows={3}
              maxLength={OFFER_MESSAGE_MAX}
              placeholder="Ямар ажилд, яагаад урьж байгаагаа бичнэ үү"
              error={errors.message?.message}
              {...register("message")}
            />
            <InterviewFormatFields register={register} errors={errors} format={format} />
            <div className={c.slotList}>
              {slots.fields.map((slot, index) => (
                <div key={slot.id} className={c.slot}>
                  <Input
                    label={index === 0 ? "Ярилцлагын цаг" : `Ярилцлагын цаг ${index + 1}`}
                    required
                    type="datetime-local"
                    error={errors.slots?.[index]?.at?.message}
                    {...register(`slots.${index}.at`)}
                  />
                  {index > 0 && (
                    <IconButton
                      icon={X}
                      label={`Ярилцлагын цаг ${index + 1}-ыг хасах`}
                      onClick={() => {
                        setFocus(`slots.${index - 1}.at`);
                        slots.remove(index);
                      }}
                    />
                  )}
                </div>
              ))}
              {slots.fields.length < MAX_SLOTS && (
                <Button size="sm" variant="ghost" icon={Plus} onClick={() => slots.append({ at: "" })}>
                  Цаг нэмэх
                </Button>
              )}
            </div>
            <Input label="Хариу өгөх хугацаа" required type="date" error={errors.respondBy?.message} {...register("respondBy")} />
          </form>
        </Dialog.Body>
        <Dialog.Footer>
          <Button variant="sec" disabled={isSubmitting} onClick={onClose}>
            Болих
          </Button>
          <Button type="submit" form={FORM_ID} loading={isSubmitting}>
            Санал илгээх
          </Button>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  );
}
