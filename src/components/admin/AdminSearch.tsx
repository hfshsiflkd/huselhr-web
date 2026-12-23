"use client";
import { Search } from "lucide-react";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { Spinner } from "@/components/ui/Spinner";
import { Tag } from "@/components/ui/Tag";
import { useToast } from "@/components/ui/Toast";
import { queueCaption, queueHref, queueStatus, queueTitle } from "@/lib/admin/queue";
import { errorText } from "@/lib/api/errors";
import { useAdminSearch } from "@/lib/api/queries/admin";
import type { AdminQueueItem } from "@/lib/api/schema";
import a from "./admin.module.css";

const MIN = 2;

/** Толгойн хайлт. Утас, регистр бичиж болох тул үг нь URL-д биш, хүсэлтийн биед явна. */
export function AdminSearch() {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const search = useAdminSearch();
  const toast = useToast();
  function submit(event: FormEvent) {
    event.preventDefault();
    const q = text.trim();
    if (q.length < MIN) {
      toast.show({ tone: "error", text: `Хайх үгээ ${MIN}-оос дээш тэмдэгтээр бичнэ үү.` });
      input.current?.focus();
      return;
    }
    setOpen(true);
    search.mutate({ q });
  }
  return (
    <form role="search" className={a.search} onSubmit={submit}>
      <label className="hr-sr" htmlFor="admin-search">
        Хайх
      </label>
      <Icon icon={Search} size={18} />
      <input
        ref={input}
        id="admin-search"
        className="hr-input"
        type="search"
        autoComplete="off"
        maxLength={100}
        placeholder="Байгууллага, зар, утас, код"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Content title="Хайлтын илэрц" size="lg">
          <Dialog.Body>
            <div aria-live="polite" aria-busy={search.isPending}>
              {search.isPending ? (
                <p className={a.searching}>
                  <Spinner /> Хайж байна…
                </p>
              ) : search.isError ? (
                <p className="body">{errorText(search.error, "q")}</p>
              ) : search.data?.items.length ? (
                <Results items={search.data.items} total={search.data.total} onSelect={() => setOpen(false)} />
              ) : (
                <EmptyState headingLevel={3} icon={Search} title="Илэрц олдсонгүй" text="Нэр, зарын гарчиг, утас, кодоо шалгаад дахин хайна уу." />
              )}
            </div>
          </Dialog.Body>
        </Dialog.Content>
      </Dialog.Root>
    </form>
  );
}

function Results({ items, total, onSelect }: { items: AdminQueueItem[]; total: number; onSelect: () => void }) {
  return (
    <>
      <p className={"small " + a.dim}>{total > items.length ? `${total} илэрцээс эхний ${items.length}` : `${total} илэрц`}</p>
      <ul className={a.results}>
        {items.map((item) => {
          const status = queueStatus(item);
          return (
            <li key={item.id}>
              <Link href={queueHref(item)} onClick={onSelect}>
                <span>
                  <span className="body-strong">{queueTitle(item)}</span>
                  <span className={"caption " + a.dim}>{[queueCaption(item), item.orgName].filter(Boolean).join(" · ")}</span>
                </span>
                <Tag tone={status.tone}>{status.label}</Tag>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
