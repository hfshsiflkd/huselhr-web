"use client";

import Link from "next/link";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, Lock } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Segmented } from "@/components/ui/Segmented";
import { Select } from "@/components/ui/Select";
import { useAuth } from "@/components/auth/context";
import { useCreateSpecialRequest } from "@/lib/api/queries/employer";
import { cx } from "@/lib/cx";
import { applyServerErrors, type FormFailure } from "@/lib/forms/serverErrors";
import {
  specialRequestDefaults,
  specialRequestSchema,
  toSpecialRequestBody,
  type RequesterType,
  type SpecialRequestValues,
} from "@/lib/forms/specialRequest";
import { FormFailureNotice } from "./FormFailureNotice";
import { focusOnMount } from "./focusOnMount";
import styles from "./pages.module.css";

interface Option {
  id: string;
  label: string;
}

export interface SpecialRequestOptions {
  professions: readonly Option[];
  industries: readonly Option[];
  contactTimes: readonly Option[];
}

const REQUESTER_OPTIONS = [
  { value: "seeker", label: "Ажил горилогч" },
  { value: "employer", label: "Ажил олгогч" },
] as const;

const FIELDS: (keyof SpecialRequestValues)[] = [
  "requesterType",
  "professionId",
  "industryGroupId",
  "currentEmployer",
  "previousEmployers",
  "preferredContactTimeId",
];

/** Хүсэлтийн хариу: «Хүсэлтийн код: ТҮ-[КОД]». */
interface Receipt {
  code: string;
}

/**
 * Pub-Special «Хүсэлтийн бүртгэл» → Pub-Special-Sent. `POST /special-requests` нэвтэрсэн хэрэглэгчээс (401 бол
 * дахин нэвтрүүлээд үргэлжлүүлнэ). Ажил олгогчид «Хайж буй ажилтан», байгууллагын талбаргүй (D-007).
 */
export function SpecialRequestForm({ options }: { options: SpecialRequestOptions }) {
  const auth = useAuth();
  const create = useCreateSpecialRequest();
  const [failure, setFailure] = useState<FormFailure | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const form = useForm<SpecialRequestValues>({
    resolver: zodResolver(specialRequestSchema),
    defaultValues: specialRequestDefaults(),
    reValidateMode: "onBlur",
  });
  const { errors } = form.formState;
  const field = form.register;
  const requesterType = useWatch({ control: form.control, name: "requesterType" });
  const seeker = requesterType === "seeker";

  const onSubmit = form.handleSubmit(async (values) => {
    setFailure(null);
    try {
      if(auth && !auth.user && !await auth.login(values.requesterType))return;
      const result = await create.mutateAsync(toSpecialRequestBody(values));
      setReceipt({ code: result.code });
    } catch (error) {
      setFailure(applyServerErrors(error, form.setError, FIELDS));
    }
  });

  const startOver = () => {
    form.reset(specialRequestDefaults(requesterType));
    setReceipt(null);
    setFailure(null);
    // Маягт дахин mount болсны дараа эхний талбар руу (focus body руу унахгүй).
    requestAnimationFrame(() => form.setFocus("professionId"));
  };

  const dashboardHref = seeker ? "/me" : "/employer";

  return (
    <>
      <div className={cx(styles.row, styles.between, styles.wrapx, styles.gap12)}>
        <h2 id="special-request-title" className={cx("section-title", styles.m0)}>
          Хүсэлтийн бүртгэл
        </h2>
        <Controller
          control={form.control}
          name="requesterType"
          render={({ field: { value, onChange } }) => (
            <Segmented<RequesterType>
              label="Хэн хүсэлт гаргах"
              options={REQUESTER_OPTIONS}
              value={value}
              onValueChange={(next) => {
                onChange(next);
                form.clearErrors();
              }}
            />
          )}
        />
      </div>

      {receipt ? (
        <>
          <div ref={focusOnMount} tabIndex={-1} className={cx(styles.mt24, styles.focusTarget)}>
            <Notice tone="ok" title="Хүсэлтийг хүлээн авлаа" icon={CircleCheck} iconSize={20} role="status">
              Хүсэлтийн код: <b>{receipt.code}</b>. Зуучлалын ажилтан 2 ажлын өдрийн дотор тантай холбогдож, үйлчилгээний
              төлбөр, нөхцлийг тохирно. Хүсэлт 30 хоног хүчинтэй.
            </Notice>
          </div>
          <div className={cx(styles.row, styles.gap8, styles.mt16)}>
            <ButtonLink href={dashboardHref} variant="sec">
              Самбар руу очих
            </ButtonLink>
            <Button variant="ghost" onClick={startOver}>
              Шинэ хүсэлт
            </Button>
          </div>
        </>
      ) : (
        <form noValidate onSubmit={onSubmit} aria-labelledby="special-request-title">
          <div className={cx(styles.fgrid, styles.mt24)}>
            <Select label={seeker ? "Хайж буй ажил" : "Хайж буй ажилтан"} required error={errors.professionId?.message} {...field("professionId")}>
              <option value="">Сонгоно уу</option>
              {options.professions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </Select>
            <Select
              label={seeker ? "Ажиллах хүсэлтэй салбарын бүлэг" : "Байгууллагын салбарын бүлэг"}
              required
              error={errors.industryGroupId?.message}
              {...field("industryGroupId")}
            >
              <option value="">Сонгоно уу</option>
              {options.industries.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </Select>

            {seeker && (
              <>
                <div className={styles.span2}>
                  <Notice tone="info" title="Нууцлалын шалгалт" icon={Lock} iconSize={20}>
                    Энэ мэдээллийг зөвхөн зуучлалын ажилтан харна. Таныг одоогийн болон өмнөх ажил олгогчтой тань холбохгүйн
                    тулд ашиглана.
                  </Notice>
                </div>
                <Input
                  label="Одоо ажиллаж буй байгууллага"
                  placeholder="Байгууллагын нэр"
                  autoComplete="organization"
                  required
                  maxLength={120}
                  error={errors.currentEmployer?.message}
                  {...field("currentEmployer")}
                />
                <Input
                  label="Өмнө ажиллаж байсан байгууллагууд"
                  optional
                  placeholder="Таслалаар тусгаарлана"
                  autoComplete="off"
                  error={errors.previousEmployers?.message}
                  {...field("previousEmployers")}
                />
              </>
            )}

            <Select label="Холбогдоход тохиромжтой цаг" optional error={errors.preferredContactTimeId?.message} {...field("preferredContactTimeId")}>
              <option value="">Сонгоно уу</option>
              {options.contactTimes.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </Select>
          </div>

          {failure && (
            <div className={styles.mt24}>
              <FormFailureNotice failure={failure} />
            </div>
          )}

          <div className={cx(styles.row, styles.gap12, styles.wrapx, styles.mt24)}>
            <Button type="submit" variant="pri" size="lg" loading={form.formState.isSubmitting}>
              Хүсэлт илгээх
            </Button>
            <span className={cx("caption", styles.muted)}>
              Илгээснээр <Link href="/privacy">нууцлалын бодлогыг</Link> зөвшөөрнө.
            </span>
          </div>
        </form>
      )}
    </>
  );
}
