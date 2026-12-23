"use client";
import { type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { useForm, useWatch, Controller } from "react-hook-form";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Checkbox, CheckboxGroup } from "@/components/ui/Checkbox";
import { Segmented } from "@/components/ui/Segmented";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useToast } from "@/components/ui/Toast";
import { ApiError } from "@/lib/api/errors";
import { useProfile, useSaveProfile, useUpdateProfile } from "@/lib/api/queries/seeker";
import { useTaxonomies } from "@/lib/api/queries/public";
import type { Profile, ProfileInput, ProfileKind, Taxonomies, TaxonomyItem } from "@/lib/api/schema";
import { formatRelativeDateTime } from "@/lib/format/date";
import { contractById } from "@/config/legal";
import { defaults, groups, changedFields, valuesForSave } from "./profile";
import { PanelState, missingProfile, Progress } from "./shared";
import { CvField } from "./CvField";
import s from "@/components/dashboard/Panel.module.css";

export function Anket() {
  const p = useProfile();
  const tx = useTaxonomies();
  if (!tx.data || (!p.data && !missingProfile(p.error)))
    return (
      <PanelState
        loading={p.isPending || tx.isPending}
        retry={() => {
          void tx.refetch();
          void p.refetch();
        }}
      />
    );
  return <Editor profile={p.data} tx={tx.data} now={p.dataUpdatedAt} />;
}
type Key = keyof ProfileInput;
const contract = contractById("seeker");
function Editor({ profile, tx, now }: { profile?: Profile; tx: Taxonomies; now: number }) {
  const form = useForm<ProfileInput>({ defaultValues: defaults(profile) });
  const {
    control,
    register,
    formState: { errors, dirtyFields },
    getValues,
    resetField,
    clearErrors,
    setError,
  } = form;
  const kind = useWatch({ control, name: "kind" });
  const create = useSaveProfile(),
    update = useUpdateProfile();
  const busy = create.isPending || update.isPending;
  const toast = useToast();
  const dirty = (key: Key) => !!dirtyFields[key];
  function fail(fields: Readonly<Record<string, string>>, message: string) {
    const entries = Object.entries(fields);
    for (const [key, message] of entries) setError(key as Key, { message });
    if (entries.length) form.setFocus(entries[0][0] as Key);
    setError("root", { message });
  }
  async function save(index?: number) {
    if (busy) return;
    clearErrors();
    const payload = valuesForSave(getValues(), dirty, !profile, index);
    const check = changedFields.safeParse(payload);
    if (!check.success) {
      fail(
        Object.fromEntries(
          check.error.issues.map((i) => [
            i.path[0],
            i.path[0] === "email" ? "Имэйл хаягаа зөв оруулна уу." : i.message,
          ]),
        ),
        "Мэдээллээ шалгана уу.",
      );
      return;
    }
    if (!Object.keys(payload).length) {
      toast.show({ text: "Хадгалаагүй өөрчлөлт алга" });
      return;
    }
    try {
      const result = profile ? await update.mutateAsync(payload) : await create.mutateAsync(payload as ProfileInput);
      const saved = defaults(result);
      for (const field of Object.keys(payload) as Key[]) {
        if (field === "kind" && index !== undefined) continue;
        resetField(field, { defaultValue: saved[field] });
      }
      if (!profile && index !== undefined) form.setValue("kind", kind, { shouldDirty: true });
      toast.show({ text: "Мэдээллийг хадгаллаа" });
    } catch (e) {
      fail(
        e instanceof ApiError ? e.fields : {},
        e instanceof ApiError ? e.message : "Хадгалж чадсангүй. Дахин оролдоно уу.",
      );
    }
  }
  function section(i: number, title: string, children: ReactNode) {
    return (
      <section aria-label={title} className={s.mt24}>
        <h2 className="subhead">
          {i + 1}. {title}
        </h2>
        <div className={s.formGrid + " " + s.mt12}>{children}</div>
        {(profile ? groups[i].some(dirty) : i === 0) && (
          <div className={s.mt12}>
            <Button variant="sec" size="sm" disabled={busy} onClick={() => save(i)}>
              Хэсгийг хадгалах
            </Button>
          </div>
        )}
      </section>
    );
  }
  function select(key: Key, label: string, items: TaxonomyItem[]) {
    return (
      <Select label={label} {...register(key)} error={errors[key]?.message}>
        <option value="">Сонгоно уу</option>
        {items.map((x) => (
          <option value={x.id} key={x.id}>
            {x.label}
          </option>
        ))}
      </Select>
    );
  }
  function multi(name: "salesChannelIds" | "productIds", label: string, items: TaxonomyItem[]) {
    return (
      <Controller
        control={control}
        name={name}
        render={({ field: { value = [], onChange } }) => (
          <div className="hr-field">
            <span className="hr-label">{label}</span>
            <details className={s.details}>
              <summary
                className="hr-input"
                aria-label={
                  label +
                  ": " +
                  (items
                    .filter((x) => value.includes(x.id))
                    .map((x) => x.label)
                    .join(", ") || "Сонгоно уу")
                }
              >
                {items
                  .filter((x) => value.includes(x.id))
                  .map((x) => x.label)
                  .join(", ") || "Сонгоно уу"}
                <Icon icon={ChevronDown} />
              </summary>
              <CheckboxGroup legend={label} hideLegend>
                {items.map((x) => (
                  <Checkbox
                    key={x.id}
                    label={x.label}
                    checked={value.includes(x.id)}
                    onChange={(e) => onChange(e.target.checked ? [...value, x.id] : value.filter((id) => id !== x.id))}
                  />
                ))}
              </CheckboxGroup>
            </details>
          </div>
        )}
      />
    );
  }
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
      className={"hr-card " + s.pad}
    >
      <div className={s.between}>
        <div>
          <h1 className="page-title-sm">Миний анкет</h1>
          <p className={"small " + s.muted + " " + s.mt4}>
            Хүссэн ажилдаа сонгогдоход нөлөөлөх тул анкетаа бүрэн, зөв бөглөнө үү.
          </p>
        </div>
        <Controller
          control={control}
          name="kind"
          render={({ field }) => (
            <Segmented<ProfileKind>
              label="Анкетын хэлбэр"
              options={[
                { value: "quick", label: "Товч бүртгэл" },
                { value: "full", label: "Бүрэн анкет" },
              ]}
              value={field.value}
              onValueChange={field.onChange}
            />
          )}
        />
      </div>
      <Progress value={profile?.completeness ?? 0} />
      <div className={s.mt24}>
        <CvField file={profile?.cv ?? null} disabled={!profile} />
      </div>
      <fieldset disabled={busy} className={s.fields}>
        <legend className="hr-sr">Миний анкет</legend>
        {section(
          0,
          "Үндсэн мэдээлэл",
          <>
            <Input label="Овог, нэр" {...register("fullName")} error={errors.fullName?.message} />
            <Input label="Утасны дугаар" inputMode="numeric" {...register("phone")} error={errors.phone?.message} />
            {select("locationId", "Хаана амьдардаг", tx.locations)}
            {select("desiredJobId", "Хайж буй ажил", tx.professions)}
            {select("experienceId", "Салбарт ажилласан хугацаа", tx.experience)}
            {select("driverLicenseId", "Жолооны үнэмлэх", tx.driverLicenses)}
            {multi("salesChannelIds", "Ажиллаж байсан суваг", tx.salesChannels)}
            {select("scheduleId", "Ажиллах цаг", tx.schedules)}
            {!profile && (
              <div className={s.wide}>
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
            )}
          </>,
        )}
        {kind === "full" && (
          <>
            {section(
              1,
              "Хувийн мэдээлэл",
              <>
                <Input
                  label="Төрсөн он"
                  inputMode="numeric"
                  {...register("birthYear", { setValueAs: (v) => (v === "" ? undefined : Number(v)) })}
                  error={errors.birthYear?.message}
                />
                {select("gender", "Хүйс", [
                  { id: "male", label: "Эрэгтэй" },
                  { id: "female", label: "Эмэгтэй" },
                ])}
                <Input label="Имэйл" type="email" optional {...register("email")} error={errors.email?.message} />
                <Input
                  label="Регистрийн дугаар"
                  hint="Зөвхөн зуучлалын ажилтан харна"
                  {...register("registerNumber")}
                  error={errors.registerNumber?.message}
                />
              </>,
            )}
            {section(
              2,
              "Боловсрол",
              <>
                {select("educationLevelId", "Боловсролын түвшин", tx.educationLevels)}
                <Input label="Эзэмшсэн мэргэжил" optional {...register("major")} error={errors.major?.message} />
              </>,
            )}
            {section(
              3,
              "Ажлын туршлага, хүлээлт",
              <>
                <Input
                  label="Сүүлд ажилласан албан тушаал"
                  {...register("lastPosition")}
                  error={errors.lastPosition?.message}
                />
                {select("salaryExpectationId", "Цалингийн хүлээлт", tx.salaryExpectations)}
                {select("startTimingId", "Хэзээнээс ажилд орох", tx.startTimings)}
                {multi("productIds", "Борлуулж байсан бүтээгдэхүүн", tx.productCategories)}
                <div className={s.wide}>
                  <Textarea
                    label="Өөрийн тухай"
                    optional
                    rows={4}
                    placeholder="Туршлага, давуу талаа товч бичнэ үү"
                    {...register("about")}
                    error={errors.about?.message}
                  />
                </div>
              </>,
            )}
          </>
        )}
        {section(
          4,
          "Нууцлал",
          <div className={s.wide + " " + s.stack}>
            <Checkbox
              {...register("poolConsent")}
              label="Анкетаа горилогчийн санд оруулж, «ХҮСЭЛ HR»-тай гэрээтэй ажил олгогчид харуулахыг зөвшөөрч байна."
            />
            <Checkbox {...register("hideFromCurrentEmployer")} label="Одоогийн ажил олгогчоосоо анкетаа нуух" />
          </div>,
        )}
      </fieldset>
      {errors.root && (
        <p role="alert" className="hr-error-text">
          {errors.root.message}
        </p>
      )}
      <div className={[s.row, s.top, s.mt24].join(" ")}>
        <Button type="submit" size="lg" loading={busy} loadingText="Хадгалж байна…">
          Хадгалах
        </Button>
        <Button variant="sec" size="lg" disabled={busy} onClick={() => form.reset(defaults(profile))}>
          Болих
        </Button>
        {profile && (
          <span className={"caption " + s.muted}>
            Сүүлд хадгалсан: {formatRelativeDateTime(profile.updatedAt, now)}
          </span>
        )}
      </div>
    </form>
  );
}
