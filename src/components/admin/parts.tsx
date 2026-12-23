"use client";
import { Clock } from "lucide-react";
import { Fragment, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Icon } from "@/components/ui/Icon";
import { Textarea } from "@/components/ui/Textarea";
import { errorText } from "@/lib/api/errors";
import type { AdminDecided, AdminQueueItem } from "@/lib/api/schema";
import { cx } from "@/lib/cx";
import { formatDateTime, formatElapsed } from "@/lib/format/date";
import s from "@/components/dashboard/Panel.module.css";
import a from "./admin.module.css";

export const REASON_MAX = 500;

/** «2 цаг», «26 цаг · хэтэрсэн». */
export function Wait({ since, overdue, now }: { since: string; overdue: boolean; now: number }) {
  return (
    <span className={cx("small", a.wait, overdue && a.late)}>
      <Icon icon={Clock} size={14} />
      {formatElapsed(since, now)}
      {overdue && " · хэтэрсэн"}
    </span>
  );
}

/** Хүснэгтийн багана: хийх ажилд хүлээсэн хугацаа, шийдсэнд хэн, хэзээ. */
export function WaitOrDecided({ item, open, now }: { item: AdminQueueItem; open: boolean; now: number }) {
  if (open || !item.decided) return <Wait since={item.waitingSince} overdue={item.overdue} now={now} />;
  return <span className="small">{decidedText(item.decided)}</span>;
}

/** Хэн, хэзээ шийдсэн: «[ОВОГ НЭР] · 2026.12.17 · 10:05». */
export function decidedText({ by, at }: AdminDecided): string {
  return [by ?? "Автоматаар", formatDateTime(at)].join(" · ");
}

/** Нэр: утга жагсаалт. Хоосон утгатай мөр гарахгүй. */
export function Facts({ rows, className }: { rows: [string, ReactNode][]; className?: string }) {
  return (
    <dl className={cx("body", s.kv, className)}>
      {rows.map(
        ([label, value]) =>
          value && (
            <Fragment key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </Fragment>
          ),
      )}
    </dl>
  );
}

export const telHref = (phone: string) => `tel:${phone.replace(/\s/g, "")}`;

export function CallLink({ phone }: { phone: string }) {
  return (
    <a className={a.call} href={telHref(phone)}>
      Залгах
    </a>
  );
}

/** Жагсаалтаас мөр сонгоход фокус дэлгэрэнгүйн гарчигт очно (`openedRef`-ийг мөр тэмдэглэнэ). Хуудас ачаалахад хөдлөхгүй. */
export function useFocusOnOpen(heading: RefObject<HTMLElement | null>, openedRef: RefObject<boolean>) {
  useEffect(() => {
    if (!openedRef.current) return;
    openedRef.current = false;
    heading.current?.focus();
  }, [heading, openedRef]);
}

/**
 * Баталгаажуулах цонх нээх, серверийн хариу хүлээх, алдаа харуулах. Амжилттай бол товчнууд алга болдог
 * тул фокус дэлгэрэнгүйн гарчиг руу, болих үед нээсэн товч руу буцна.
 */
export function useDecision<K extends string>(heading: RefObject<HTMLElement | null>) {
  const [asking, setAsking] = useState<K | null>(null);
  const [error, setError] = useState("");
  const returnFocusRef = useRef<HTMLElement | null>(null);
  return {
    asking,
    ask(kind: K, opener: HTMLElement) {
      returnFocusRef.current = opener;
      setError("");
      setAsking(kind);
    },
    /** ConfirmDialog, ReasonDialog-ийн нийтлэг prop. */
    dialog: { open: true, onOpenChange: (open: boolean) => !open && setAsking(null), returnFocusRef, error },
    async run(action: () => Promise<unknown>, field?: string): Promise<boolean> {
      setError("");
      try {
        await action();
      } catch (e) {
        setError(errorText(e, field));
        return false;
      }
      returnFocusRef.current = heading.current;
      return true;
    },
  };
}

export interface ReasonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  returnFocusRef: RefObject<HTMLElement | null>;
  error: string;
  title: string;
  description: string;
  /** Шалтгааны талбарын шошго. */
  label: string;
  placeholder?: string;
  required: string;
  confirmLabel: string;
  confirmingLabel: string;
  tone?: "danger" | "pri";
  onReason: (reason: string) => Promise<boolean>;
}

/** Шалтгаан заавал бичих шийдвэр (буцаах, татгалзах). */
export function ReasonDialog({ label, placeholder, required, onReason, error, ...dialog }: ReasonDialogProps) {
  const [reason, setReason] = useState("");
  const [missing, setMissing] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  return (
    <ConfirmDialog
      {...dialog}
      error={error}
      onConfirm={() => {
        const text = reason.trim();
        if (text) return onReason(text);
        setMissing(true);
        field.current?.focus();
        return false;
      }}
    >
      <Textarea
        ref={field}
        label={label}
        required
        rows={3}
        maxLength={REASON_MAX}
        placeholder={placeholder}
        value={reason}
        onChange={(event) => {
          setReason(event.target.value.slice(0, REASON_MAX));
          setMissing(false);
        }}
        error={missing && required}
      />
    </ConfirmDialog>
  );
}
