"use client";
import type { LucideIcon } from "lucide-react";
import type Link from "next/link";
import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";
import { useMemo, useRef, type ComponentProps, type ComponentType, type ReactNode, type RefObject } from "react";
import { Pager } from "@/components/dashboard/List";
import { PanelError, PanelLoading } from "@/components/dashboard/PanelState";
import { EmptyState } from "@/components/ui/EmptyState";
import { PAGE_SIZE } from "@/components/ui/Pagination";
import { Segmented } from "@/components/ui/Segmented";
import { queueHref } from "@/lib/admin/queue";
import { useAdminQueue } from "@/lib/api/queries/admin";
import type { AdminQueueItem, AdminQueueType } from "@/lib/api/schema";
import s from "@/components/dashboard/Panel.module.css";
import t from "@/components/dashboard/Table.module.css";
import a from "./admin.module.css";

/** Сонгосон мөрийн дэлгэрэнгүйд өгөх утгууд. */
export interface DetailProps {
  id: string;
  /** Мөр сонгож нээсэн эсэх: `useFocusOnOpen`. */
  openedRef: RefObject<boolean>;
  /** Шийдсэн бичлэг жагсаалтаас гарсан ч дэлгэрэнгүй нь нээлттэй үлдэнэ. */
  onDecided: () => void;
}

export interface RowProps {
  item: AdminQueueItem;
  /** Эхний таб (хийх ажил) эсэх. */
  open: boolean;
  now: number;
  /** Мөрийг нээх `Link`, `ButtonLink`-ийн prop. */
  link: Pick<ComponentProps<typeof Link>, "scroll" | "onClick" | "aria-current"> & { href: string };
}

interface QueuePanelProps {
  type: AdminQueueType;
  title: string;
  text: string;
  /** Эхнийх нь анхдагч, тоотой харагдана. */
  tabs: readonly { value: string; label: string }[];
  icon: LucideIcon;
  empty: string;
  /** Баганын гарчиг. Хоосон бол дэлгэц уншигчид «Үйлдэл». */
  head: (open: boolean) => string[];
  /** Мөрийн нүднүүд, эхнийх нь `th scope="row"`. */
  Row: ComponentType<RowProps>;
  /** Сонгоогүй үед эхний мөрийг нээх эсэх. */
  autoSelect?: boolean;
  /** Хүснэгт, дэлгэрэнгүй хоёрын хооронд. */
  children?: ReactNode;
  Detail: ComponentType<DetailProps>;
}

/** Админы жагсаалт + сонгосон бичлэг. Төлөв, хуудас, id URL-д (`?status=&page=&id=`), нэр ба утас орохгүй. */
export function QueuePanel({ type, title, text, tabs, icon, empty, head, Row, autoSelect, children, Detail }: QueuePanelProps) {
  const parsers = useMemo(
    () => ({ status: parseAsStringLiteral(tabs.map((tab) => tab.value)).withDefault(tabs[0].value), id: parseAsString, page: parseAsInteger.withDefault(1) }),
    [tabs],
  );
  const [{ status, id, page }, setFilter] = useQueryStates(parsers);
  const query = useAdminQueue({ type, status, page: Math.max(1, page), pageSize: PAGE_SIZE });
  const openedRef = useRef(false);
  const { data } = query;
  if (!data) return query.isError ? <PanelError retry={() => query.refetch()} /> : <PanelLoading title={title} />;
  const open = status === tabs[0].value;
  const openCount = data.statusCounts.find((item) => item.id === tabs[0].value)?.count ?? 0;
  const selected = id ?? (autoSelect ? data.items[0]?.targetId : undefined);
  return (
    <>
      <section className={"hr-card " + s.clip} aria-busy={query.isPlaceholderData}>
        <div className={[s.pad, s.between, s.line].join(" ")}>
          <div>
            <h1 className="section-title">{title}</h1>
            <p className={"small " + s.muted + " " + s.mt4}>{text}</p>
          </div>
          <Segmented
            label="Төлөв"
            value={status}
            onValueChange={(value) => void setFilter({ status: value, id: null, page: null })}
            options={tabs.map(({ value, label }, index) => ({ value, label: index ? label : `${label} (${openCount})` }))}
          />
        </div>
        {data.items.length ? (
          <div className={t.box}>
            <table className={t.table + " " + a.table}>
              <caption className="hr-sr">{title}</caption>
              <thead>
                <tr>
                  {head(open).map((label) => (
                    <th key={label} scope="col">
                      {label || <span className="hr-sr">Үйлдэл</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.items.map((item) => {
                  const current = item.targetId === selected || undefined;
                  const link = { href: queueHref(item, page), scroll: false, "aria-current": current, onClick: () => void (openedRef.current = true) };
                  return (
                    <tr key={item.id} data-current={current}>
                      <Row item={item} open={open} now={query.dataUpdatedAt} link={link} />
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState headingLevel={2} icon={icon} title={open ? empty : "Энэ төлөвт бичлэг алга"} />
        )}
        <Pager data={data} go={(next) => void setFilter({ page: next, id: null })} />
      </section>
      {children}
      {selected && <Detail key={selected} id={selected} openedRef={openedRef} onDecided={() => void setFilter({ id: selected })} />}
    </>
  );
}
