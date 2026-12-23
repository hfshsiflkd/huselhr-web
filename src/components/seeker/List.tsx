import { type ReactNode, useState } from "react";
import { Search } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button, ButtonLink } from "@/components/ui/Button";
import { PAGE_SIZE } from "@/components/ui/Pagination";
import type { PageMeta } from "@/lib/api/schema";
import s from "./Panel.module.css";

export function List({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={"hr-card " + s.clip}>
      <div className={[s.pad, s.between, s.line].join(" ")}>
        <div>
          <h1 className="section-title">{title}</h1>
          {description && <p className={"small " + s.muted + " " + s.mt4}>{description}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}
export function Empty({ title, filtered }: { title: string; filtered?: boolean }) {
  return (
    <EmptyState headingLevel={2} icon={Search} title={title}>
      {!filtered && <ButtonLink href="/">Ажлын зар үзэх</ButtonLink>}
    </EmptyState>
  );
}
export function usePaging() {
  const [page, setPage] = useState(1);
  return { params: { page, pageSize: PAGE_SIZE }, setPage };
}
export function Pager({ data, go }: { data: PageMeta; go: (page: number) => void }) {
  const { page, pageSize, total } = data;
  if (page === 1 && total <= pageSize) return null;
  return (
    <nav aria-label="Хуудас сонгох" className={s.pad + " " + s.between}>
      <Button size="sm" variant="sec" disabled={page === 1} onClick={() => go(page - 1)}>
        Өмнөх
      </Button>
      <span className="small">
        {page} / {Math.max(page, Math.ceil(total / pageSize))}
      </span>
      <Button size="sm" variant="sec" disabled={page * pageSize >= total} onClick={() => go(page + 1)}>
        Дараах
      </Button>
    </nav>
  );
}
