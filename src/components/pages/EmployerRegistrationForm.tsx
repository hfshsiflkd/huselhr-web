"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Checkbox, CheckboxGroup } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { loginHref } from "@/config/nav";
import { contractById } from "@/config/legal";
import { useRegisterEmployer } from "@/lib/api/queries/employer";
import { cx } from "@/lib/cx";
import {
  EMPLOYER_REGISTRATION_DEFAULTS,
  employerRegistrationSchema,
  toEmployerRegistrationBody,
  type EmployerRegistrationValues,
} from "@/lib/forms/employerRegistration";
import { applyServerErrors, type FormFailure } from "@/lib/forms/serverErrors";
import { FormFailureNotice } from "./FormFailureNotice";
import { focusOnMount } from "./focusOnMount";
import styles from "./pages.module.css";

interface Option {
  id: string;
  label: string;
}

const FIELDS = Object.keys(EMPLOYER_REGISTRATION_DEFAULTS) as (keyof EmployerRegistrationValues)[];

/**
 * Pub-Employers «Байгууллага бүртгүүлэх»: RHF + Zod, `POST /employers`. Алдаа талбар бүрийн доор (client ба
 * серверийн). Амжилттай бол маягтын оронд «Бүртгэлийг хүлээн авлаа» (artboard-гүй, D-007).
 */
export function EmployerRegistrationForm({ industries }: { industries: readonly Option[] }) {
  const contract = contractById("employer");
  const register = useRegisterEmployer();
  const [failure, setFailure] = useState<FormFailure | null>(null);
  const form = useForm<EmployerRegistrationValues>({
    resolver: zodResolver(employerRegistrationSchema),
    defaultValues: EMPLOYER_REGISTRATION_DEFAULTS,
    mode: "onSubmit",
    reValidateMode: "onBlur",
  });
  const { errors } = form.formState;
  const field = form.register;

  const onSubmit = form.handleSubmit(async (values) => {
    setFailure(null);
    try {
      await register.mutateAsync(toEmployerRegistrationBody(values));
    } catch (error) {
      setFailure(applyServerErrors(error, form.setError, FIELDS, "registerNumber"));
    }
  });

  if (register.isSuccess) {
    return (
      <div ref={focusOnMount} tabIndex={-1} className={cx(styles.mt24, styles.focusTarget)}>
        <Notice tone="ok" title="Бүртгэлийг хүлээн авлаа" icon={CircleCheck} iconSize={20} role="status">
          Зуучлалын ажилтан холбогдож байгууллагыг баталгаажуулна. Баталгаажсаны дараа зар нийтлэгдэнэ. Регистрийн
          дугаараараа нэвтэрч самбартаа орно.
        </Notice>
        <div className={cx(styles.row, styles.gap8, styles.mt16)}>
          {/* TODO(4): Нэвтрэх цонх (Dlg-Login, ажил олгогч). */}
          <ButtonLink href={loginHref} variant="sec">
            Нэвтрэх
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} aria-labelledby="employer-register-title">
      <div className={cx(styles.fgrid, styles.mt24)}>
        <Input label="Байгууллагын нэр" placeholder="[БАЙГУУЛЛАГЫН НЭР]" autoComplete="organization" required maxLength={120} error={errors.name?.message} {...field("name")} />
        <Input
          label="Регистрийн дугаар"
          placeholder="7 оронтой"
          inputMode="numeric"
          autoComplete="off"
          maxLength={7}
          required
          error={errors.registerNumber?.message}
          {...field("registerNumber")}
        />
        <div className={styles.span2}>
          <Select label="Үйл ажиллагааны чиглэл" required error={errors.industryId?.message} {...field("industryId")}>
            <option value="">Сонгоно уу</option>
            {industries.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </Select>
        </div>
        <Input label="Холбогдох хүний нэр" placeholder="[ОВОГ НЭР]" autoComplete="name" required maxLength={100} error={errors.contactName?.message} {...field("contactName")} />
        <Input
          label="Албан тушаал"
          placeholder="Хүний нөөцийн менежер"
          autoComplete="organization-title"
          required
          maxLength={100}
          error={errors.contactPosition?.message}
          {...field("contactPosition")}
        />
        <Input
          label="Утас"
          placeholder="8 оронтой"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          maxLength={8}
          required
          hint="Нэвтрэх код энэ дугаарт очно"
          error={errors.phone?.message}
          {...field("phone")}
        />
        <Input label="Имэйл" placeholder="[ИМЭЙЛ]" type="email" autoComplete="email" required maxLength={120} error={errors.email?.message} {...field("email")} />
      </div>

      <div className={styles.mt24}>
        <CheckboxGroup legend="Зөвшөөрөл" hideLegend error={errors.contractAccepted?.message}>
          <div className={cx(styles.stack, styles.gap12)}>
          <Checkbox
            label={
              <span>
                Ажил олгогчийн хөдөлмөр зуучлалын гэрээг (<Link href={`/contracts#${contract.id}`}>{contract.code}</Link>) уншиж,
                зөвшөөрч байна.
              </span>
            }
            aria-invalid={errors.contractAccepted ? true : undefined}
            {...field("contractAccepted")}
          />
          <Checkbox label={<span>Монголын Борлуулагчдын Холбооны үйлчилгээ, сургалтын мэдээлэл авахыг зөвшөөрч байна.</span>} {...field("marketingConsent")} />
          </div>
        </CheckboxGroup>
      </div>

      {failure && (
        <div className={styles.mt24}>
          <FormFailureNotice failure={failure} />
        </div>
      )}

      <div className={cx(styles.row, styles.gap12, styles.wrapx, styles.mt24)}>
        <Button type="submit" variant="cta" size="lg" loading={form.formState.isSubmitting} loadingText="Бүртгэж байна…">
          Бүртгүүлэх
        </Button>
        <span className={cx("caption", styles.muted)}>
          Бүртгүүлснээр <Link href="/privacy">нууцлалын бодлогыг</Link> зөвшөөрнө.
        </span>
      </div>
    </form>
  );
}
