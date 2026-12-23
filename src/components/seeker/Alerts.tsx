"use client";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ToggleControl } from "@/components/ui/Toggle";
import { IconButton } from "@/components/ui/IconButton";
import { useToast } from "@/components/ui/Toast";
import { changeDialog } from "@/components/dialogs/navigation";
import { useUndoRemoval } from "@/components/dialogs/useUndoRemoval";
import { useAlerts, useUpdateAlert } from "@/lib/api/queries/seeker";
import { usePendingRemovals } from "@/lib/api/queries/removal";
import type { Alert } from "@/lib/api/schema";
import { List, Empty, Pager, usePaging } from "@/components/dashboard/List";
import { PanelState } from "./shared";
import s from "@/components/dashboard/Panel.module.css";
const frequency = { daily: "Өдөр бүр", weekly: "7 хоног бүр", instant: "Шууд" };
export function Alerts() {
  const { params, setPage } = usePaging();
  const query = useAlerts(params);
  const pending = usePendingRemovals("alerts");
  if (!query.data) return <PanelState loading={query.isPending} retry={() => query.refetch()} />;
  const rows = query.data.items.filter((row) => !pending.includes(row.id));
  return (
    <List
      title="Зарын мэдэгдэл"
      description="Хадгалсан хайлттай тохирох шинэ зар гарвал имэйл эсвэл SMS-ээр мэдэгдэнэ."
      actions={
        <Button icon={Plus} size="sm" variant="sec" onClick={(e) => changeDialog("alert", e.currentTarget)}>
          Шинэ мэдэгдэл
        </Button>
      }
    >
      {rows.length ? (
        rows.map((item) => <Row key={item.id} item={item} />)
      ) : (
        <Empty filtered title="Зарын мэдэгдэл алга" />
      )}
      <Pager data={query.data} go={setPage} />
    </List>
  );
}
function Row({ item }: { item: Alert }) {
  const toggle = useUpdateAlert();
  const remove = useUndoRemoval("alerts");
  const toast = useToast();
  const { label, id, channels, lastMatchCount } = item;
  return (
    <article aria-label={label} className={[s.entry, s.pad, s.between].join(" ")}>
      <div className={s.grow}>
        <h2 className="body-strong">{label}</h2>
        <p className={"small " + s.muted + " " + s.mt4}>
          {frequency[item.frequency]} ·{" "}
          {channels.length === 2 ? "SMS ба имэйл" : channels.includes("sms") ? "SMS" : "Имэйл"}
          {lastMatchCount > 0 ? " · Сүүлд: " + lastMatchCount + " шинэ зар" : ""}
        </p>
      </div>
      <ToggleControl
        label="Мэдэгдэл асаах"
        checked={toggle.isPending ? toggle.variables.enabled : item.enabled}
        disabled={toggle.isPending}
        onCheckedChange={(enabled) =>
          toggle.mutate(
            { id, enabled },
            { onError: () => toast.show({ text: "Өөрчлөлт хадгалагдсангүй.", tone: "error" }) },
          )
        }
      />
      <IconButton icon={Trash2} label="Мэдэгдэл устгах" disabled={toggle.isPending} onClick={() => remove(id)} />
    </article>
  );
}
