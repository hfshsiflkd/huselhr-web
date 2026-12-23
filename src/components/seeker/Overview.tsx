"use client";
import Link from "next/link";
import { ArrowRight, CircleAlert, CircleCheck, Search } from "lucide-react";
import { useAuth } from "@/components/auth/context";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { SkeletonJobList } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { useProfile, useMatchingJobs } from "@/lib/api/queries/seeker";
import { formatDeadline } from "@/lib/format/date";
import { Jobs, PanelState, Progress, missingProfile } from "./shared";
import { ProfileActions, statusLabel } from "./ProfileActions";
import s from "@/components/dashboard/Panel.module.css";

export function Overview() {
  const profile = useProfile();
  const { user } = useAuth()!;
  const { data: p, dataUpdatedAt: now } = profile;
  if (!p)
    return (
      <PanelState
        loading={profile.isPending}
        retry={() => profile.refetch()}
        empty={missingProfile(profile.error) ? "Анкет үүсгээгүй байна" : undefined}
      />
    );
  const counts = user?.counts;
  const visible = p.poolConsent && p.status === "active";
  const last = user?.name?.split(/\s+/).at(-1);
  // Mock нэр «[ОВОГ НЭР]»: сүүлийн үгийн нээх хаалтыг буцаана.
  const name = last?.endsWith("]") && !last.startsWith("[") ? `[${last}` : last;
  return (
    <>
      <section className={"hr-card " + s.pad}>
        <h1 className="page-title-sm">Сайн байна уу, {name || "Ажил горилогч"}</h1>
        <p className={"body " + s.ink + " " + s.mt4}>
          Хайж буй ажил:{" "}
          <b>{p.desiredJob.label}</b> · {p.location.label}
        </p>
        <ol className={"caption " + s.steps}>
          {["Анкетаа бөглөнө", "Зар сонгоно", "Анкетаа илгээнэ", "Ажил олгогч холбогдоно"].map((label, i) => (
            <li key={label} data-done={i < 2 ? "" : undefined} aria-current={i === 2 ? "step" : undefined}>
              {i + 1}. {label}
            </li>
          ))}
        </ol>
      </section>
      <div className={s.three}>
        <div className={"hr-card " + s.stat}>
          <div className={"small " + s.muted}>Анкет үзсэн ажил олгогч</div>
          <span className="stat">{p.profileViews30d}</span>
          <div className={"caption " + s.muted}>Сүүлийн 30 хоногт</div>
        </div>
        {[
          ["Ирсэн санал", counts?.offersNew, "/me/offers", "Саналыг үзэх"],
          ["Илгээсэн өргөдөл", counts?.applications, "/me/applications", "Хариуг үзэх"],
        ].map(([label, count, href, link]) => (
          <div className={"hr-card " + s.stat} key={label}>
            <div className={"small " + s.muted}>{label}</div>
            <span className="stat">{count ?? 0}</span>
            <Link href={String(href)} className={"hr-link small " + s.link}>
              {link} <Icon icon={ArrowRight} />
            </Link>
          </div>
        ))}
      </div>
      <div className={s.two}>
        <section className={"hr-card " + s.pad}>
          <div className={s.between}>
            <h2 className="section-title">Анкетын бүрдэл</h2>
            <span className={"stat " + s.percent}>{p.completeness}%</span>
          </div>
          <p className={"small " + s.muted + " " + s.mt4}>Бүрэн анкеттай горилогчтой ажил олгогч илүү холбогддог.</p>
          <Progress value={p.completeness} />
          <ul className={s.list}>
            {p.completenessItems.map((item) => (
              <li key={item.key}>
                <span className={item.done ? s.done : s.muted}>
                  <Icon icon={item.done ? CircleCheck : CircleAlert} />
                </span>
                <span className={"body " + s.grow + (item.done ? " " + s.dim : "")}>
                  {item.label}
                  <span className="hr-sr">{item.done ? " бүрэн" : " дутуу"}</span>
                </span>
                {!item.done && <span className={"small " + s.muted}>+{item.weight}%</span>}
              </li>
            ))}
          </ul>
          <ButtonLink href="/me/anket" size="sm">
            Анкетаа гүйцээх
          </ButtonLink>
        </section>
        <section className={"hr-card " + s.pad}>
          <div className={s.between}>
            <h2 className="section-title">Анкетын төлөв</h2>
            <span className={p.status === "active" ? "hr-tag hr-tag--ok" : "hr-tag"}>{statusLabel(p)}</span>
          </div>
          <p className={"body " + s.ink + " " + s.mt8}>
            {visible
              ? "Таны анкет горилогчийн санд харагдаж байна. Тохирох ажил олгогч танд санал илгээх боломжтой."
              : "Таны анкет горилогчийн санд харагдахгүй байна."}
          </p>
          {p.activeUntil && (
            <dl className={"body " + s.kv + " " + s.mt16}>
              <dt>Хүчинтэй хугацаа</dt>
              <dd>{formatDeadline(p.activeUntil, now)}</dd>
            </dl>
          )}
          <ProfileActions profile={p} extend />
          <p className={"hr-hint " + s.mt12}>
            Ажилд орсон бол анкетаа идэвхгүй болгоно уу. Идэвхтэй хэвээр байвал ажил олгогчид тантай холбогдсоор байна.
          </p>
        </section>
      </div>
      <Recommendations />
    </>
  );
}
function Recommendations() {
  const query = useMatchingJobs();
  return (
    <section className={"hr-card " + s.clip}>
      <div className={[s.pad, s.between, s.line].join(" ")}>
        <div>
          <h2 className="section-title">Танд тохирох зар</h2>
          <p className={"small " + s.muted + " " + s.mt4}>Таны анкетыг нээлттэй зартай тулгаж гаргав.</p>
        </div>
        <Link href="/me/matches" className={"hr-link small " + s.link}>
          Бүгдийг үзэх
        </Link>
      </div>
      {query.isPending ? (
        <SkeletonJobList />
      ) : query.isError ? (
        <ErrorState title="Зар ачаалж чадсангүй" onRetry={() => query.refetch()} />
      ) : query.data.items.length ? (
        <Jobs headingLevel={3} items={query.data.items.slice(0, 3)} now={query.dataUpdatedAt} />
      ) : (
        <EmptyState icon={Search} title="Танд тохирох зар алга" />
      )}
    </section>
  );
}
