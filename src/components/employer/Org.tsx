"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { PanelError, PanelLoading } from "@/components/dashboard/PanelState";
import { FormFailureNotice } from "@/components/pages/FormFailureNotice";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Tag } from "@/components/ui/Tag";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";
import { useEmployerOrg, useUpdateEmployerOrg } from "@/lib/api/queries/employer";
import { useTaxonomies } from "@/lib/api/queries/public";
import type { EmployerOrg, Taxonomies } from "@/lib/api/schema";
import { employerOrgSchema, toEmployerOrgBody, toEmployerOrgValues, type EmployerOrgValues } from "@/lib/forms/employerOrg";
import { applyServerErrors, type FormFailure } from "@/lib/forms/serverErrors";
import { VERIFICATION } from "./Dashboard";
import { LogoField } from "./LogoField";
import s from "@/components/dashboard/Panel.module.css";

export function EmployerOrgPanel() {
  const org = useEmployerOrg();
  const tx = useTaxonomies();
  if (org.isPending || tx.isPending) return <PanelLoading title="Байгууллагын мэдээлэл" />;
  if (org.isError || tx.isError)
    return (
      <PanelError
        retry={() => {
          void org.refetch();
          void tx.refetch();
        }}
      />
    );
  return <OrgForm org={org.data} tx={tx.data} />;
}

const FIELDS = Object.keys(employerOrgSchema.shape) as (keyof EmployerOrgValues)[];

function OrgForm({ org, tx }: { org: EmployerOrg; tx: Taxonomies }) {
  const update = useUpdateEmployerOrg();
  const toast = useToast();
  const [failure, setFailure] = useState<FormFailure | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EmployerOrgValues>({
    resolver: zodResolver(employerOrgSchema),
    defaultValues: toEmployerOrgValues(org),
    reValidateMode: "onBlur",
  });
  const status = VERIFICATION[org.verificationStatus];
  const submit = handleSubmit(async (values) => {
    setFailure(null);
    try {
      reset(toEmployerOrgValues(await update.mutateAsync(toEmployerOrgBody(values))));
      toast.show({ text: "Мэдээллийг хадгаллаа" });
    } catch (error) {
      setFailure(applyServerErrors(error, setError, FIELDS));
    }
  });
  return (
    <section className={"hr-card " + s.pad}>
      <div className={s.between}>
        <h1 className="section-title">Байгууллагын мэдээлэл</h1>
        <Tag tone={status.tone} icon={org.verificationStatus === "verified" ? ShieldCheck : undefined}>
          {status.label}
        </Tag>
      </div>
      <LogoField name={org.name} logoUrl={org.logoUrl} />
      <form noValidate onSubmit={submit} aria-label="Байгууллагын мэдээлэл">
        <div className={s.formGrid + " " + s.mt24}>
          <Input label="Байгууллагын нэр" value={org.name} readOnly hint="Нэр солих бол зуучлалын ажилтанд хандана" />
          <Input label="Регистрийн дугаар" value={org.registerNumber} readOnly />
          <Select label="Үйл ажиллагааны чиглэл" required error={errors.industryId?.message} {...register("industryId")}>
            {tx.industries.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </Select>
          <Select label="Ажилтны тоо" required error={errors.employeeCountId?.message} {...register("employeeCountId")}>
            <option value="">Сонгоно уу</option>
            {tx.employeeCounts.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </Select>
          <div className={s.wide}>
            <Textarea
              label="Танилцуулга"
              optional
              rows={4}
              placeholder="Байгууллагын товч танилцуулга"
              error={errors.description?.message}
              {...register("description")}
            />
          </div>
          <Input label="Холбогдох хүн" autoComplete="name" required error={errors.contactName?.message} {...register("contactName")} />
          <Input
            label="Албан тушаал"
            autoComplete="organization-title"
            required
            error={errors.contactPosition?.message}
            {...register("contactPosition")}
          />
          <Input
            label="Утас"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            maxLength={8}
            required
            hint="Нэвтрэх код энэ дугаарт очно"
            error={errors.phone?.message}
            {...register("phone")}
          />
          <Input label="Имэйл" type="email" autoComplete="email" required error={errors.email?.message} {...register("email")} />
        </div>
        {failure && (
          <div className={s.mt24}>
            <FormFailureNotice failure={failure} />
          </div>
        )}
        <div className={s.row + " " + s.mt24}>
          <Button type="submit" loading={isSubmitting} loadingText="Хадгалж байна…">
            Хадгалах
          </Button>
          <Button
            variant="sec"
            disabled={isSubmitting}
            onClick={() => {
              setFailure(null);
              reset();
            }}
          >
            Болих
          </Button>
        </div>
      </form>
    </section>
  );
}
