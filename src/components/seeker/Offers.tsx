"use client";
import { Check, Calendar } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Radio, RadioGroup } from "@/components/ui/Radio";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/Toast";
import { useMyOffers, useDeclineOffer, useAcceptOffer, useProposeTime } from "@/lib/api/queries/seeker";
import { useTaxonomies } from "@/lib/api/queries/public";
import { formatDateTime, formatRelativeDate, formatDeadline } from "@/lib/format/date";
import { ApiError } from "@/lib/api/errors";
import type { Offer, OfferDeclineReason } from "@/lib/api/schema";
import { PanelState } from "./shared";
import { List, Empty, Pager, usePaging } from "@/components/dashboard/List";
import s from "@/components/dashboard/Panel.module.css";

export function Offers() {
  const { params, setPage } = usePaging();
  const query = useMyOffers(params);
  if (!query.data) return <PanelState loading={query.isPending} retry={() => query.refetch()} />;
  return (
    <List
      title="Ажил олгогчоос ирсэн санал"
      description="Горилогчийн сангаас таныг сонирхсон ажил олгогчийн санал энд ирнэ."
    >
      {query.data.items.length ? (
        query.data.items.map((item) => <Invitation key={item.id} item={item} now={query.dataUpdatedAt} />)
      ) : (
        <Empty title="Ирсэн санал алга" />
      )}
      <Pager data={query.data} go={setPage} />
    </List>
  );
}
function Invitation({ item, now }: { item: Offer; now: number }) {
  const format = item.interviewFormat === "online" ? "Онлайн" : "Биечлэн";
  return (
    <article className={[s.pad, s.entry, s.offer].join(" ")}>
      <CompanyLogo name={item.company.name} src={item.company.logoUrl} decorative />
      <div className={s.grow}>
        <div className={s.between}>
          <h2 className="card-title">{item.job?.title ?? "Ярилцлагын санал"}</h2>
          <StatusBadge kind="offer" status={item.status} />
        </div>
        <div className={"small " + s.ink}>
          {item.company.name} · {formatRelativeDate(item.createdAt, now)}
        </div>
        {item.status === "new" && (
          <>
            <p className={"body " + s.dim + " " + s.mt8}>{item.message}</p>
            <dl className={"body " + s.kv + " " + s.mt12}>
              <dt>Ярилцлагын хэлбэр</dt>
              <dd>
                {format}
                {item.address ? " · " + item.address : ""}
              </dd>
              <dt>Санал болгосон цаг</dt>
              <dd>{item.proposedSlots.map(formatDateTime).join(" эсвэл ")}</dd>
              {item.candidateSlot && (
                <>
                  <dt>Таны санал</dt>
                  <dd>{formatDateTime(item.candidateSlot)}</dd>
                </>
              )}
              <dt>Хариу өгөх хугацаа</dt>
              <dd>{formatDeadline(item.respondBy, now)}</dd>
            </dl>
            <div className={s.actions}>
              <ChooseTime item={item} />
              <Decline item={item} />
            </div>
          </>
        )}
        {item.status === "accepted" && item.acceptedSlot && (
          <p className={"small " + s.muted + " " + s.mt8}>
            Ярилцлага: {formatDateTime(item.acceptedSlot)} · {format}
            {item.address ? " · " + item.address : ""}
          </p>
        )}
      </div>
    </article>
  );
}
function ChooseTime({ item }: { item: Offer }) {
  const [mode, setMode] = useState<"accept" | "propose" | null>(null);
  const [slot, setSlot] = useState("");
  const [error, setError] = useState("");
  const accept = useAcceptOffer();
  const propose = useProposeTime();
  const toast = useToast();
  const busy = accept.isPending || propose.isPending;
  const other = mode === "propose";
  function submit() {
    if (!slot || busy) return;
    const mutation = other ? propose : accept;
    mutation.mutate(
      { id: item.id, slot: other ? slot + ":00+08:00" : slot },
      {
        onError: (e) => setError(e instanceof ApiError ? (e.fields.slot ?? e.message) : "Дахин оролдоно уу."),
        onSuccess: () => {
          setMode(null);
          toast.show({ text: other ? "Өөр цаг санал болголоо" : "Саналыг хүлээн авлаа" });
        },
      },
    );
  }
  return (
    <>
      <Button
        icon={Check}
        onClick={() => {
          setMode("accept");
          setSlot(item.proposedSlots[0]);
          setError("");
        }}
      >
        Хүлээн авах
      </Button>
      <Button
        icon={Calendar}
        variant="sec"
        onClick={() => {
          setMode("propose");
          setSlot("");
          setError("");
        }}
      >
        Өөр цаг санал болгох
      </Button>
      <Dialog.Root
        open={!!mode}
        onOpenChange={(open) => {
          if (!busy && !open) setMode(null);
        }}
      >
        <Dialog.Content title={other ? "Өөр цаг санал болгох" : "Ярилцлагын цаг сонгох"}>
          <Dialog.Body>
            {other ? (
              <Input
                label="Ярилцлагын цаг"
                hint="Улаанбаатарын цагаар"
                type="datetime-local"
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                error={error}
              />
            ) : (
              <RadioGroup legend="Санал болгосон цаг" error={error}>
                {item.proposedSlots.map((t) => (
                  <Radio
                    key={t}
                    name="time"
                    checked={slot === t}
                    onChange={() => setSlot(t)}
                    label={formatDateTime(t)}
                  />
                ))}
              </RadioGroup>
            )}
          </Dialog.Body>
          <Dialog.Footer>
            <Button variant="sec" disabled={busy} onClick={() => setMode(null)}>
              Болих
            </Button>
            <Button disabled={!slot} loading={busy} onClick={submit}>
              {other ? "Илгээх" : "Хүлээн авах"}
            </Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    </>
  );
}
function Decline({ item }: { item: Offer }) {
  const tx = useTaxonomies();
  const decline = useDeclineOffer();
  const toast = useToast();
  const [reason, setReason] = useState<OfferDeclineReason>();
  async function confirm() {
    try {
      await decline.mutateAsync({ id: item.id, reason });
      toast.show({ text: "Саналаас татгалзлаа" });
      return true;
    } catch {
      return false;
    }
  }
  return (
    <ConfirmDialog
      title="Саналаас татгалзах уу?"
      tone="danger"
      description={item.company.name + "-ийн ярилцлагын санал хаагдана. Энэ үйлдлийг буцаах боломжгүй."}
      trigger={<Button variant="ghost">Татгалзах</Button>}
      confirmLabel="Татгалзах"
      onConfirm={confirm}
      onOpenChange={(open) => {
        if (open) {
          decline.reset();
          setReason(undefined);
        }
      }}
      error={decline.isError ? "Саналд хариулж чадсангүй. Дахин оролдоно уу." : undefined}
    >
      <RadioGroup
        legend={
          <>
            Шалтгаан <span className={s.optional}>(заавал биш)</span>
          </>
        }
      >
        <div className={s.reasons}>
          {tx.data?.offerDeclineReasons.map((r) => (
            <Radio
              key={r.id}
              name="reason"
              label={r.label}
              checked={reason === r.id}
              onChange={() => setReason(r.id as OfferDeclineReason)}
            />
          ))}
        </div>
      </RadioGroup>
    </ConfirmDialog>
  );
}
