"use client";
import { useState } from "react";
import { Bell } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Checkbox, CheckboxGroup } from "@/components/ui/Checkbox";
import { Notice } from "@/components/ui/Notice";
import { Segmented } from "@/components/ui/Segmented";
import { Textarea } from "@/components/ui/Textarea";
import { Tag } from "@/components/ui/Tag";
import { useToast } from "@/components/ui/Toast";
import { useJobFilters } from "@/components/home/JobFiltersContext";
import { filterChips, toJobsQuery } from "@/lib/jobs/filters";
import { useTaxonomies } from "@/lib/api/queries/public";
import { useCreateAlert } from "@/lib/api/queries/seeker";
import { useSendFeedback } from "@/lib/api/queries/employer";
import type { Me, AlertFrequency, AlertChannel } from "@/lib/api/schema";
import { closeDialog } from "./navigation";
import { Window } from "./Window";
import s from "./dialogs.module.css";

const feedback = z.object({
  topicId: z.string().min(1, "Сэдвээ сонгоно уу."),
  phone: z.string().regex(/^\d{8}$/, "8 оронтой дугаар оруулна уу."),
  message: z.string().trim().min(1, "Санал хүсэлтээ бичнэ үү.").max(1000, "1000 тэмдэгт хүртэл"),
});
const questions = [
  ["Анкетаа хэрхэн сунгах вэ?", "Миний анкет хэсэгт орж «Сунгах» товчийг дарна уу."],
  ["Ажил олгогч хариу өгөхгүй байна", "Илгээсэн өргөдөл хэсгээс төлвөө шалгана уу. Ажил олгогч хариу өгөх үүрэггүй."],
  ["Код ирэхгүй байна", "Дугаараа шалгаад тоолуур дуусахад «Код дахин авах» товчийг дарна уу."],
];
export function Help() {
  const tx = useTaxonomies();
  const send = useSendFeedback();
  const [answer, setAnswer] = useState("");
  const {
    register,
    handleSubmit,
    formState: { isDirty, errors },
  } = useForm<z.infer<typeof feedback>>({ resolver: zodResolver(feedback) });
  const title = "Тусламж, санал хүсэлт";
  if (send.isSuccess)
    return (
      <Window
        title={title}
        size="sheet"
        submit={
          <Button variant="sec" block onClick={closeDialog}>
            Хаах
          </Button>
        }
      >
        <Notice tone="ok" role="status" title="Хүсэлтийг хүлээн авлаа" iconSize={20}>
          Зуучлалын ажилтан ажлын цагаар 1 өдрийн дотор хариулна. Хариу таны утсанд SMS-ээр ирнэ.
        </Notice>
      </Window>
    );
  return (
    <Window
      title={title}
      size="sheet"
      dirty={isDirty}
      busy={send.isPending}
      error={tx.error ?? send.error}
      submit={
        <Button type="submit" form="feedback" block loading={send.isPending} disabled={!tx.data}>
          Илгээх
        </Button>
      }
    >
      <p className={`small ${s.text}`}>
        Асуулт, санал хүсэлт, гомдлоо бичнэ үү. Зуучлалын ажилтан 1 ажлын өдрийн дотор хариулна.
      </p>
      <form
        id="feedback"
        className={s.stack}
        onSubmit={handleSubmit((data) => {
          if (!send.isPending) send.mutate(data);
        })}
        noValidate
      >
        <Select
          label="Сэдэв"
          // Ачаалж байх үеийн option-ыг маягтын анхны утга болгохгүй.
          {...(tx.data ? register("topicId") : {})}
          busy={tx.isPending}
          error={errors.topicId?.message}
        >
          {tx.data?.helpTopics.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </Select>
        <Input
          label="Утас"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="8 оронтой"
          {...register("phone")}
          error={errors.phone?.message}
        />
        <Textarea
          label="Таны бичих зүйл"
          rows={5}
          placeholder="Дэлгэрэнгүй бичнэ үү"
          {...register("message")}
          error={errors.message?.message}
        />
      </form>
      <div className={s.faq}>
        <div className="subhead">Түгээмэл асуулт</div>
        <ul>
          {questions.map(([label, text]) => (
            <li key={label}>
              <button
                type="button"
                aria-expanded={answer === text}
                onClick={() => setAnswer(answer === text ? "" : text)}
              >
                {label}
              </button>
              {answer === text && <p className="small">{text}</p>}
            </li>
          ))}
        </ul>
      </div>
    </Window>
  );
}

const options = [
  { value: "instant", label: "Шууд" },
  { value: "daily", label: "Өдөр бүр" },
  { value: "weekly", label: "7 хоног бүр" },
] as const;
export function Alert({ user }: { user: Me }) {
  const { filters } = useJobFilters();
  const { data: tx } = useTaxonomies();
  const create = useCreateAlert();
  const toast = useToast();
  const [frequency, setFrequency] = useState<AlertFrequency>("daily");
  const [channels, setChannels] = useState<AlertChannel[]>(["sms"]);
  const [profession, setProfession] = useState("");
  const [location, setLocation] = useState("");
  const criteria = toJobsQuery(filters);
  delete criteria.sort;
  delete criteria.tab;
  delete criteria.page;
  const choose = Object.keys(criteria).length === 0;
  if (profession) criteria.profession = [profession];
  if (location) criteria.location = [location];
  const empty = Object.keys(criteria).length === 0;
  const chips = tx
    ? filterChips(filters, {
        prof: tx.professions,
        loc: tx.locations,
        lvl: tx.levels,
        type: tx.schedules,
        quick: tx.quickFilters,
      })
    : [];
  function submit() {
    if (!create.isPending)
      create.mutate(
        { criteria, frequency, channels },
        {
          onSuccess: () => {
            toast.show({ text: "Зарын мэдэгдэл үүслээ." });
            closeDialog();
          },
        },
      );
  }
  return (
    <Window
      title="Зарын мэдэгдэл авах"
      cancel
      busy={create.isPending}
      error={create.error}
      submit={
        <Button icon={Bell} onClick={submit} disabled={empty || !channels.length} loading={create.isPending}>
          Мэдэгдэл авах
        </Button>
      }
    >
      <p className={`small ${s.text}`}>Энэ хайлттай тохирох шинэ зар гарвал мэдэгдэнэ.</p>
      <div className={s.chips}>
        {filters.q && <Tag tone="new">{filters.q}</Tag>}
        {chips.map((c) => (
          <Tag key={c.key} tone="new">
            {c.label}
          </Tag>
        ))}
        {choose && (
          <>
            <Select label="Хайж буй ажил" value={profession} onChange={(e) => setProfession(e.target.value)}>
              <option value="">Бүх ажил</option>
              {tx?.professions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </Select>
            <Select label="Байршил" value={location} onChange={(e) => setLocation(e.target.value)}>
              <option value="">Бүх байршил</option>
              {tx?.locations.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </Select>
          </>
        )}
        {empty && <Notice>Хайлтын нөхцөл сонгоно уу.</Notice>}
      </div>
      <div className={s.stack}>
        <div className="hr-field">
          <span className="hr-label">Хэр давтамжтай</span>
          <Segmented<AlertFrequency> label="Давтамж" options={options} value={frequency} onValueChange={setFrequency} />
        </div>
        <CheckboxGroup legend="Хаашаа" error={!channels.length ? "Суваг сонгоно уу." : undefined}>
          <div className={s.group}>
            {(["sms", "email"] as const).map((channel) => (
              <Checkbox
                key={channel}
                label={channel === "sms" ? "SMS · " + user.phoneMasked : "Имэйл"}
                checked={channels.includes(channel)}
                onChange={(e) =>
                  setChannels(e.target.checked ? [...channels, channel] : channels.filter((value) => value !== channel))
                }
              />
            ))}
          </div>
        </CheckboxGroup>
      </div>
    </Window>
  );
}
