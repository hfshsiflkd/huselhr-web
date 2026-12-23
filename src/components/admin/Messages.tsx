"use client";
import { Check, ExternalLink, FileText, MessageCircle } from "lucide-react";
import Link from "next/link";
import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";
import { useRef, useState, type RefObject } from "react";
import { Bubble, Compose } from "@/components/dashboard/Chat";
import { Pager } from "@/components/dashboard/List";
import { PanelError, PanelLoading } from "@/components/dashboard/PanelState";
import { Button, ButtonLink } from "@/components/ui/Button";
import { companyInitials, getInitials } from "@/components/ui/CompanyLogo";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Menu } from "@/components/ui/Menu";
import { Segmented } from "@/components/ui/Segmented";
import { useToast } from "@/components/ui/Toast";
import { REQUESTERS, SECTIONS } from "@/lib/admin/queue";
import { CANNED_REPLIES } from "@/lib/admin/replies";
import { useAdminMessages, useAdminThread, useReplyAdminMessage, useResolveAdminThread } from "@/lib/api/queries/admin";
import type { AdminThread } from "@/lib/api/schema";
import { cx } from "@/lib/cx";
import { calendarDaysAgo, formatRelativeDate, formatTime } from "@/lib/format/date";
import { decidedText, useDecision, useFocusOnOpen } from "./parts";
import s from "@/components/dashboard/Panel.module.css";
import c from "@/components/dashboard/Chat.module.css";
import a from "./admin.module.css";

const LIST_SIZE = 20;
const FILTERS = ["unanswered", "all"] as const;
const parsers = {
  filter: parseAsStringLiteral(FILTERS).withDefault("unanswered"),
  id: parseAsString,
  page: parseAsInteger.withDefault(1),
};

/** Admin-Msgs: ажил олгогч, горилогчтой харилцах. Ажил олгогчийн /employer/messages-тэй нэг өгөгдөл. */
export function AdminMessages() {
  const [{ filter, id, page }, setFilter] = useQueryStates(parsers);
  const query = useAdminMessages({ filter, page: Math.max(1, page), pageSize: LIST_SIZE });
  const openedRef = useRef(false);
  /** Бичиж дуусаагүй хариу: өөр харилцаа руу шилжихэд алдагдахгүй. Зөвхөн санах ойд. */
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const { data } = query;
  if (!data) return query.isError ? <PanelError retry={() => query.refetch()} /> : <PanelLoading title="Мессеж" />;
  const selected = id ?? data.items[0]?.id;
  return (
    <div className={"hr-card " + a.inbox}>
      <section aria-labelledby="inbox-title" aria-busy={query.isPlaceholderData}>
        <div className={a.listHead}>
          <h1 id="inbox-title" className="section-title">
            Мессеж
          </h1>
          <Segmented
            label="Шүүлтүүр"
            value={filter}
            onValueChange={(value) => void setFilter({ filter: value, id: null, page: null })}
            options={[
              { value: "unanswered", label: `Хариулаагүй (${data.counts.unanswered})` },
              { value: "all", label: "Бүгд" },
            ]}
          />
        </div>
        {data.items.length ? (
          <ul className={a.queue + " " + a.threads}>
            {data.items.map((thread) => (
              <ThreadRow
                key={thread.id}
                thread={thread}
                now={query.dataUpdatedAt}
                current={thread.id === selected}
                href={threadHref(thread.id, filter, page)}
                onOpen={() => (openedRef.current = true)}
              />
            ))}
          </ul>
        ) : (
          <p className={["small", s.muted, a.none].join(" ")}>{filter === "unanswered" ? "Бүх мессежид хариулсан." : "Мессеж алга."}</p>
        )}
        <Pager data={data} go={(next) => void setFilter({ page: next, id: null })} />
      </section>
      {selected ? (
        <Thread
          key={selected}
          id={selected}
          openedRef={openedRef}
          draft={drafts[selected] ?? ""}
          onDraft={(text) => setDrafts((all) => ({ ...all, [selected]: text }))}
          onDecided={() => void setFilter({ id: selected })}
        />
      ) : (
        <EmptyState headingLevel={2} icon={MessageCircle} title="Хариулах мессеж алга" text="Шинэ мессеж ирэхэд энд харагдана." />
      )}
    </div>
  );
}

function threadHref(id: string, filter: (typeof FILTERS)[number], page: number): string {
  const query = new URLSearchParams();
  if (filter === "all") query.set("filter", filter);
  if (page > 1) query.set("page", String(page));
  query.set("id", id);
  return `${SECTIONS.message.path}?${query}`;
}

/** Өнөөдрийнх цагаар, бусад нь өдрөөр: «09:05», «Өчигдөр». */
function shortTime(value: string, now: number): string {
  return calendarDaysAgo(value, now) <= 0 ? formatTime(value) : formatRelativeDate(value, now);
}

function ThreadRow({ thread, now, current, href, onOpen }: { thread: AdminThread; now: number; current: boolean; href: string; onOpen: () => void }) {
  const { type, name } = thread.counterpart;
  return (
    <li>
      <Link href={href} scroll={false} aria-current={current || undefined} onClick={onOpen}>
        <span className={cx(s.avatar, a.avatar, type === "employer" && s.square)} aria-hidden="true">
          {type === "employer" ? companyInitials(name) : getInitials(name)}
        </span>
        <span>
          <span className={a.rowHead}>
            <b className="small">{name}</b>
            <time className={"caption " + s.muted} dateTime={thread.lastMessageAt}>
              {shortTime(thread.lastMessageAt, now)}
            </time>
          </span>
          <span className={"caption " + s.muted}>{REQUESTERS[type]}</span>
          <span className={"small " + a.preview}>{thread.lastMessagePreview}</span>
        </span>
      </Link>
    </li>
  );
}

interface ThreadProps {
  id: string;
  openedRef: RefObject<boolean>;
  draft: string;
  onDraft: (text: string) => void;
  onDecided: () => void;
}

function Thread({ id, openedRef, draft, onDraft, onDecided }: ThreadProps) {
  const query = useAdminThread(id);
  const heading = useRef<HTMLHeadingElement>(null);
  if (!query.data) return <div>{query.isError ? <PanelError retry={() => query.refetch()} /> : <PanelLoading title="Мессежүүд" />}</div>;
  return <Conversation thread={query.data} now={query.dataUpdatedAt} heading={heading} openedRef={openedRef} draft={draft} onDraft={onDraft} onDecided={onDecided} />;
}

function Conversation({
  thread,
  now,
  heading,
  openedRef,
  draft,
  onDraft,
  onDecided,
}: Omit<ThreadProps, "id"> & { thread: AdminThread; now: number; heading: RefObject<HTMLHeadingElement | null> }) {
  const { type, name, orgId, registerNumber, activeJobsCount } = thread.counterpart;
  useFocusOnOpen(heading, openedRef);
  const field = useRef<HTMLTextAreaElement>(null);
  const reply = useReplyAdminMessage(thread.id);
  const resolve = useResolveAdminThread(thread.id);
  const decision = useDecision<"resolve">(heading);
  const toast = useToast();
  const about = [REQUESTERS[type], registerNumber && `Регистр ${registerNumber}`, activeJobsCount !== null && `${activeJobsCount} идэвхтэй зар`].filter(Boolean);
  return (
    <section className={a.conversation} aria-labelledby="thread-title">
      <div className={a.threadHead}>
        <div>
          <h2 id="thread-title" ref={heading} tabIndex={-1} className={"body-strong " + s.focusTarget}>
            {name}
          </h2>
          <p className={"caption " + s.muted}>{about.join(" · ")}</p>
        </div>
        {orgId && (
          <ButtonLink size="sm" variant="ghost" href={`${SECTIONS.org_verification.path}?id=${encodeURIComponent(orgId)}`} target="_blank">
            Байгууллагын карт
            <ExternalLink size={16} aria-hidden="true" focusable="false" />
            <span className="hr-sr"> (шинэ цонхонд нээгдэнэ)</span>
          </ButtonLink>
        )}
      </div>
      <div className={[s.pad, c.chat, a.log].join(" ")} role="log" aria-label="Мессежүүд">
        {thread.messages.map((message) => (
          <Bubble key={message.id} message={message} author={message.authorName ?? name} mine={message.sender === "staff"} now={now} />
        ))}
      </div>
      <Compose
        className={a.reply}
        fieldRef={field}
        label="Хариу"
        placeholder="Хариугаа бичнэ үү"
        required="Хариугаа бичнэ үү."
        text={draft}
        onText={onDraft}
        onSend={async (text) => {
          await reply.mutateAsync({ text });
          toast.show({ text: "Хариуг илгээлээ." });
          onDecided();
        }}
      >
        <Menu.Root>
          <Menu.Trigger asChild>
            <Button type="button" size="sm" variant="ghost" icon={FileText}>
              Бэлэн хариу
            </Button>
          </Menu.Trigger>
          <Menu.Content
            align="start"
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              field.current?.focus();
            }}
          >
            {CANNED_REPLIES.map(({ label, text }) => (
              <Menu.Item key={label} onSelect={() => onDraft(draft.trim() ? `${draft.trimEnd()}\n${text}` : text)}>
                {label}
              </Menu.Item>
            ))}
          </Menu.Content>
        </Menu.Root>
        {thread.status === "resolved" ? (
          <span className={"caption " + s.muted}>Шийдсэн{thread.decided && ` · ${decidedText(thread.decided)}`}</span>
        ) : (
          <Button type="button" size="sm" variant="ghost" icon={Check} onClick={(event) => decision.ask("resolve", event.currentTarget)}>
            Шийдсэн гэж тэмдэглэх
          </Button>
        )}
      </Compose>
      {decision.asking && (
        <ConfirmDialog
          {...decision.dialog}
          tone="pri"
          title="Шийдсэн гэж тэмдэглэх үү?"
          description="Харилцаа «Хариулаагүй» хэсгээс гарна. Шинэ мессеж ирвэл дахин харагдана."
          confirmLabel="Тэмдэглэх"
          confirmingLabel="Хадгалж байна…"
          onConfirm={async () => {
            const done = await decision.run(() => resolve.mutateAsync());
            if (done) {
              toast.show({ text: "Шийдсэн гэж тэмдэглэлээ." });
              onDecided();
            }
            return done;
          }}
        />
      )}
    </section>
  );
}
