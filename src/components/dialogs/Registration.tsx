"use client";
import { useState } from "react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Checkbox, CheckboxGroup } from "@/components/ui/Checkbox";
import { useToast } from "@/components/ui/Toast";
import { contractById } from "@/config/legal";
import { inputExamples } from "@/config/site";
import { useTaxonomies } from "@/lib/api/queries/public";
import { useSaveProfile } from "@/lib/api/queries/seeker";
import { useAuth } from "@/components/auth/context";
import { changeDialog, closeDialog } from "./navigation";
import { Window } from "./Window";
import s from "./dialogs.module.css";

const kinds = [
  [
    "quick",
    "Товч бүртгэл",
    "Утас, хайж буй ажил, байршил гэх мэт 7 асуулт.",
    "~2 минут · Ажил олгогч таныг горилогчийн сангаас олно",
  ],
  [
    "full",
    "Бүрэн анкет",
    "Боловсрол, туршлага, цалингийн хүлээлт, ур чадвар.",
    "~10 минут · Тохирлын оноо тооцогдож, илүү олон санал ирнэ",
  ],
] as const;

export function Register({ applying = false }: { applying?: boolean }) {
  const [kind, setKind] = useState<"quick" | "full">("quick");
  const [quick, setQuick] = useState(false);

  if (quick) return <Quick applying />;
  function proceed() {
    if (applying) setQuick(true);
    else changeDialog("quick");
  }
  return (
    <Window
      title="Бүртгүүлэх"
      submit={
        kind === "full" ? (
          <ButtonLink block href="/me/anket">
            Үргэлжлүүлэх
          </ButtonLink>
        ) : (
          <Button block onClick={proceed}>
            Үргэлжлүүлэх
          </Button>
        )
      }
    >
      <fieldset className="hr-fieldset">
        <legend className={`hr-label ${s.legend}`}>Анкетын хэлбэрээ сонгоно уу</legend>
        <div className={s.choices}>
          {kinds.map(([id, title, desc, note]) => (
            <label key={id} className={`hr-card ${s.choice}`}>
              <input type="radio" name="kind" checked={kind === id} onChange={() => setKind(id)} />
              <span>
                <span className="body-strong">{title}</span>
                <span className={`small ${s.text}`}>{desc}</span>
                <span className={`caption ${s.caption}`}>{note}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </Window>
  );
}

const choice = z.string().min(1, "Сонгоно уу.");
const schema = z.object({
  fullName: z.string().trim().min(1, "Овог нэрээ бичнэ үү.").max(100, "100 тэмдэгт хүртэл"),
  phone: z.string().regex(/^\d{8}$/, "8 оронтой дугаар оруулна уу."),
  locationId: choice,
  desiredJobId: choice,
  experienceId: choice,
  driverLicenseId: choice,
  scheduleId: choice,
  consentAccepted: z.boolean().refine((val) => val, "Гэрээг зөвшөөрнө үү."),
});
const selects = [
  ["locationId", "locations", "Хаана амьдардаг"],
  ["desiredJobId", "professions", "Хайж буй ажил"],
  ["experienceId", "experience", "Салбарт ажилласан хугацаа"],
  ["driverLicenseId", "driverLicenses", "Жолооны үнэмлэх"],
  ["scheduleId", "schedules", "Ажиллах цаг"],
] as const;
const contract = contractById("seeker");
export function Quick({ applying = false }: { applying?: boolean }) {
  const tx = useTaxonomies();
  const save = useSaveProfile();
  const auth = useAuth();
  const toast = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty, isSubmitting },
    setError,
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  const submit = handleSubmit(async (values) => {
    if (isSubmitting) return;
    const user = auth?.user ?? (await auth?.login());
    if (!user) return;
    if (user.role !== "seeker" || user.profileKind === "full") {
      setError("root", {
        message:
          user.role !== "seeker"
            ? "Ажил горилогчоор нэвтэрнэ үү."
            : "Бүрэн анкет бүртгэлтэй байна. Миний анкет хэсгээс засна уу.",
      });
      return;
    }
    try {
      await save.mutateAsync({ ...values, kind: "quick" });
      toast.show({ text: "Товч бүртгэл хадгалагдлаа." });
      if (!applying) closeDialog();
    } catch {
      /* Алдааг Window харуулна. */
    }
  });
  return (
    <Window
      title="Товч бүртгэл"
      size="lg"
      error={tx.error ?? save.error}
      dirty={isDirty}
      busy={isSubmitting}
      cancel
      submit={
        <Button form="quick" type="submit" disabled={!tx.data} loading={isSubmitting}>
          Бүртгүүлэх
        </Button>
      }
    >
      <form id="quick" noValidate onSubmit={submit}>
        <div className={s.grid}>
          <Input
            label="Овог, нэр"
            placeholder={inputExamples.fullName}
            autoComplete="name"
            {...register("fullName")}
            error={errors.fullName?.message}
          />
          <Input
            label="Утасны дугаар"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="8 оронтой"
            {...register("phone")}
            error={errors.phone?.message}
          />
          {selects.map(([key, list, label]) => (
            <Select key={key} label={label} {...register(key)} busy={tx.isPending} error={errors[key]?.message}>
              <option value="">Сонгоно уу</option>
              {tx.data?.[list].map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </Select>
          ))}
        </div>
        <div className={s.consent}>
          <CheckboxGroup legend="Гэрээ" hideLegend error={errors.consentAccepted?.message}>
            <Checkbox
              {...register("consentAccepted")}
              label={
                <span>
                  Ажил горилогчийн хөдөлмөр зуучлалын гэрээг (
                  <a href={"/contracts#" + contract.id} target="_blank" rel="noopener">
                    {contract.code}
                  </a>
                  ) уншиж, зөвшөөрч байна.
                </span>
              }
            />
          </CheckboxGroup>
        </div>
        {errors.root && (
          <span role="alert" className="hr-error-text">
            {errors.root.message}
          </span>
        )}
      </form>
    </Window>
  );
}
