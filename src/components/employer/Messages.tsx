"use client";
import { MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Bubble, Compose } from "@/components/dashboard/Chat";
import { PanelError, PanelLoading } from "@/components/dashboard/PanelState";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useEmployerMessages, useMarkMessagesRead, useSendEmployerMessage } from "@/lib/api/queries/employer";
import s from "@/components/dashboard/Panel.module.css";
import c from "@/components/dashboard/Chat.module.css";

const PAGE = 20;
const MAX = 100;

/** Emp-Msgs: зуучлалын ажилтантай харилцаа. 30 секунд тутам шинэчлэгдэнэ (`useEmployerMessages`). */
export function EmployerMessages() {
  const [pageSize, setPageSize] = useState(PAGE);
  const [text, setText] = useState("");
  const send = useSendEmployerMessage();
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
            <Bubble key={message.id} message={message} author="Зуучлалын ажилтан" mine={message.sender === "employer"} now={query.dataUpdatedAt} />
          ))}
        </div>
      )}
      <Compose className={s.pad} label="Мессеж" placeholder="Мессежээ бичнэ үү" required="Мессежээ бичнэ үү." text={text} onText={setText} onSend={(body) => send.mutateAsync({ text: body })} />
    </section>
  );
}
