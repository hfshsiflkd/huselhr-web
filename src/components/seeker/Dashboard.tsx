"use client";
import Link from "next/link";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { type ReactNode } from "react";
import { useAuth } from "@/components/auth/context";
import { TabsNav } from "@/components/ui/Tabs";
import { Badge } from "@/components/ui/Badge";
import { sections } from "./nav";
import { PanelState } from "./shared";
import s from "./Panel.module.css";

export function Dashboard({ children }: { children: ReactNode }) {
  const path = usePathname();
  const params = useSearchParams();
  const router = useRouter();
  const user = useAuth()?.user;
  if (user?.role !== "seeker") return <PanelState loading />;
  const items = sections(user.counts);
  const name = user.name || "Ажил горилогч";
  const preview = process.env.NODE_ENV === "development";
  const initials = name
    .replace(/[\[\]]/g, "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("");
  return (
    <div className={s.layout}>
      <aside className={"hr-card " + s.sidebar}>
        <div className={s.who}>
          <span aria-hidden className={s.avatar}>
            {initials}
          </span>
          <div>
            <div className="body-strong">{name}</div>
            <div className={"caption " + s.muted}>Ажил горилогч · {user.phoneMasked}</div>
            {user.profileKind && (
              <div className={s.mt4}>
                <span className="hr-tag hr-tag--ok hr-tag--sm">
                  {user.profileKind === "full" ? "Бүрэн анкет" : "Товч бүртгэл"}
                </span>
              </div>
            )}
          </div>
        </div>
        <nav className="hr-tabs hr-tabs--vertical" aria-label="Миний самбар">
          {items.map(({ href, label, badge }) => (
            <Link key={href} className="hr-tab" href={href} aria-current={href === path ? "page" : undefined}>
              {label}
              {badge && <Badge {...badge} />}
            </Link>
          ))}
        </nav>
      </aside>
      <div className={s.compact}>
        <TabsNav label="Миний самбар" currentHref={path} items={items} visibleCount={4} />
      </div>
      <div className={s.content} key={user.id}>
        {preview && params.has("mockError") ? (
          <PanelState retry={() => router.replace(path)} />
        ) : preview && params.has("mockEmpty") ? (
          <PanelState
            empty={(items.find((i) => i.href === path)?.label ?? "Самбар") + " хэсэгт мэдээлэл алга"}
            href={path}
          />
        ) : (
          children
        )}
      </div>
    </div>
  );
}
