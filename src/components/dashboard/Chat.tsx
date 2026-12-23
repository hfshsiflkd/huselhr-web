"use client";
import { Send } from "lucide-react";
import { useRef, useState, type FormEvent, type ReactNode, type RefObject } from "react";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { errorText } from "@/lib/api/errors";
import type { Message } from "@/lib/api/schema";
import { cx } from "@/lib/cx";
import { calendarDaysAgo, formatDate, formatTime } from "@/lib/format/date";
import c from "./Chat.module.css";

const TEXT_MAX = 2000;

/** «Өнөөдөр · 09:05», «Өчигдөр · 18:30», «2026.12.15 · 10:12». */
function sentAt(value: string, now: number): string {
  const days = calendarDaysAgo(value, now);
  return [days <= 0 ? "Өнөөдөр" : days === 1 ? "Өчигдөр" : formatDate(value), formatTime(value)].join(" · ");
}

/** Нэг мессеж. `mine`: үзэж буй талын бичсэн. */
export function Bubble({ message, author, mine, now }: { message: Message; author: string; mine: boolean; now: number }) {
  return (
    <div className={cx(c.message, mine && c.mine)}>
      {message.text}
      <small>
        {mine ? "Та" : author} · <time dateTime={message.createdAt}>{sentAt(message.createdAt, now)}</time>
      </small>
    </div>
  );
}

export interface ComposeProps {
  label: string;
  placeholder: string;
  /** Хоосон илгээх үеийн алдаа. */
  required: string;
  text: string;
  onText: (text: string) => void;
  /** Амжилттай бол талбар цэвэрлэгдэнэ. Алдаа шидвэл бичсэн текст үлдэнэ. */
  onSend: (text: string) => Promise<unknown>;
  className?: string;
  fieldRef?: RefObject<HTMLTextAreaElement | null>;
  /** Талбарын доорх нэмэлт товчнууд. */
  children?: ReactNode;
}

export function Compose({ label, placeholder, required, text, onText, onSend, className, fieldRef, children }: ComposeProps) {
  const own = useRef<HTMLTextAreaElement>(null);
  const field = fieldRef ?? own;
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    const body = text.trim();
    setError(body ? "" : required);
    if (body) {
      setSending(true);
      try {
        await onSend(body);
        onText("");
      } catch (e) {
        setError(errorText(e, "text"));
      } finally {
        setSending(false);
      }
    }
    field.current?.focus();
  }
  return (
    <form className={cx(c.compose, className)} onSubmit={submit} noValidate>
      <Textarea
        ref={field}
        label={label}
        rows={2}
        maxLength={text.length > TEXT_MAX * 0.8 ? TEXT_MAX : undefined}
        placeholder={placeholder}
        value={text}
        readOnly={sending}
        onChange={(event) => {
          onText(event.target.value.slice(0, TEXT_MAX));
          setError("");
        }}
        error={error}
      />
      <Button type="submit" icon={Send} loading={sending}>
        Илгээх
      </Button>
      {children && <div className={c.tools}>{children}</div>}
    </form>
  );
}
