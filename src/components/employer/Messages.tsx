"use client";
import { MessageCircle, Send } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { PanelError, PanelLoading } from "@/components/dashboard/PanelState";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Textarea } from "@/components/ui/Textarea";
import { cx } from "@/lib/cx";
import { ApiError } from "@/lib/api/errors";
import { useEmployerMessages, useMarkMessagesRead, useSendEmployerMessage } from "@/lib/api/queries/employer";
import type { Message } from "@/lib/api/schema";
import { calendarDaysAgo, formatDate, formatTime } from "@/lib/format/date";
import s from "@/components/dashboard/Panel.module.css";
import c from "./messages.module.css";

const PAGE = 20;
const MAX = 100;
const TEXT_MAX = 2000;

/** Emp-Msgs: зуучлалын ажилтантай харилцаа. 30 секунд тутам шинэчлэгдэнэ (`useEmployerMessages`). */
export function EmployerMessages() {
  const [pageSize, setPageSize] = useState(PAGE);
  const query = useEmployerMessages({ pageSize });
  const { mutate: markRead } = useMarkMessagesRead();
  const { data } = query;
  /** Ажилтны хамгийн сүүлийн мессеж: шинээр ирэх бүрд уншсан болгоно. */
  const lastFromStaff = data?.items.find((message) => message.sender === "staff")?.id;
  useEffect(() => {
    if (lastFromStaff) markRead();
  }, [lastFromStaff, markRead]);

  if (!data) return query.isError ? <PanelError retry={() => query.refetch()} /> : <PanelLoading title="Мэдээлэл солилцох" />;
  return (
    <section className={"hr-card " + s.clip}>
      <div className={[s.pad, s.line].join(" ")}>
        <h1 className="section-title">Мэдээлэл солилцох</h1>
        <p className={"small " + s.muted + " " + s.mt4}>
          Зуучлалын ажилтантай харилцах. Зөвхөн танд болон «ХҮСЭЛ HR»-ийн ажилтанд харагдана.
        </p>
      </div>
      {data.items.length === 0 ? (
        <EmptyState headingLevel={2} icon={MessageCircle} title="Мессеж алга" text="Асуулт, хүсэлтээ доор бичвэл зуучлалын ажилтан хариулна." />
      ) : (
        <div className={s.pad + " " + c.chat} role="log" aria-label="Мессежүүд" aria-busy={query.isPlaceholderData}>
          {data.total > data.items.length && pageSize < MAX && (
            <div className={c.older}>
              <Button size="sm" variant="ghost" loading={query.isPlaceholderData} onClick={() => setPageSize((size) => Math.min(size + PAGE, MAX))}>
                Өмнөх мессежүүд
              </Button>
            </div>
          )}
          {data.items.toReversed().map((message) => (
            <Bubble key={message.id} message={message} now={query.dataUpdatedAt} />
          ))}
        </div>
      )}
      <Compose />
    </section>
  );
}

/** «Өнөөдөр · 09:05», «Өчигдөр · 18:30», «2026.12.15 · 10:12». */
function sentAt(value: string, now: number): string {
  const days = calendarDaysAgo(value, now);
  return [days <= 0 ? "Өнөөдөр" : days === 1 ? "Өчигдөр" : formatDate(value), formatTime(value)].join(" · ");
}

function Bubble({ message, now }: { message: Message; now: number }) {
  const mine = message.sender === "employer";
  return (
    <div className={cx(c.message, mine && c.mine)}>
      {message.text}
      <small>
        {mine ? "Та" : "Зуучлалын ажилтан"} · <time dateTime={message.createdAt}>{sentAt(message.createdAt, now)}</time>
      </small>
    </div>
  );
}

function Compose() {
  const send = useSendEmployerMessage();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  function submit(event: FormEvent) {
    event.preventDefault();
    if (send.isPending) return;
    const body = text.trim();
    if (!body) {
      setError("Мессежээ бичнэ үү.");
      field.current?.focus();
      return;
    }
    setError("");
    send.mutate(
      { text: body },
      {
        onSuccess: () => {
          setText("");
          field.current?.focus();
        },
        onError: (e) => {
          setError(e instanceof ApiError ? (e.fields.text ?? e.message) : "Илгээж чадсангүй. Дахин оролдоно уу.");
          field.current?.focus();
        },
      },
    );
  }
  return (
    <form className={s.pad + " " + c.compose} onSubmit={submit} noValidate>
      <Textarea
        ref={field}
        label="Мессеж"
        rows={2}
        maxLength={text.length > TEXT_MAX * 0.8 ? TEXT_MAX : undefined}
        placeholder="Мессежээ бичнэ үү"
        value={text}
        readOnly={send.isPending}
        onChange={(event) => setText(event.target.value.slice(0, TEXT_MAX))}
        error={error}
      />
      <Button type="submit" icon={Send} loading={send.isPending}>
        Илгээх
      </Button>
    </form>
  );
}
