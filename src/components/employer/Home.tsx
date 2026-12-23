"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Bell, Check, Clock, MessageCircle, Plus } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/components/auth/context";
import { PanelError, PanelLoading } from "@/components/dashboard/PanelState";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Icon } from "@/components/ui/Icon";
import { Notice } from "@/components/ui/Notice";
import { NotificationItem } from "@/components/ui/Popover";
import { SkeletonItem } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { ApiError } from "@/lib/api/errors";
import { useEmployerStats, useUpdateEmployerJobStatus } from "@/lib/api/queries/employer";
import { useMarkNotificationsRead, useNotifications } from "@/lib/api/queries/seeker";
import type { EmployerStats } from "@/lib/api/schema";
import { safeNext } from "@/lib/auth/redirect";
import { formatRelativeDate } from "@/lib/format/date";
import { formatNumber } from "@/lib/format/number";
import s from "@/components/dashboard/Panel.module.css";

const NOTIFICATIONS = 5;

export function EmployerHome() {
  const stats = useEmployerStats();
  const org = useAuth()?.user?.org;
  if (!org || stats.isPending) return <PanelLoading title="Самбар" />;
  if (stats.isError) return <PanelError retry={() => stats.refetch()} />;
  const { summary, hireCheck } = stats.data;
  return (
    <>
      {org.verificationStatus === "pending" && (
        <Notice icon={Clock} iconSize={20} title="Бүртгэл баталгаажуулалт хүлээгдэж байна">
          Зуучлалын ажилтан 1 ажлын өдрийн дотор тантай холбогдож байгууллагыг баталгаажуулна. Баталгаажсаны дараа зар
          нийтлэгдэнэ. Одоо зараа бөглөж захиалга өгч болно.
        </Notice>
      )}
      {org.verificationStatus === "rejected" && (
        <Notice tone="bad" iconSize={20} title="Байгууллагын бүртгэл баталгаажаагүй">
          Зар нийтлэгдэхгүй. Шалтгааныг тодруулах бол <Link href="/employer/messages">зуучлалын ажилтанд бичнэ үү</Link>.
        </Notice>
      )}
      <section className={"hr-card " + s.pad}>
        <div className={s.between}>
          <div>
            <h1 className="page-title-sm">Сайн байна уу, {org.name}</h1>
            <p className={"body " + s.ink + " " + s.mt4}>Захиалга, зарууд, ирсэн өргөдөл бүгд нэг дор.</p>
          </div>
          <ButtonLink variant="cta" icon={Plus} href="/employer/post">
            Зар оруулах
          </ButtonLink>
        </div>
      </section>
      <div className={s.four}>
        <Stat label="Идэвхтэй зар" value={summary.activeJobs} />
        <Stat label="Ирсэн өргөдөл" value={summary.applicationsTotal}>
          <StatLink href="/employer/applications">Үзэх</StatLink>
        </Stat>
        <Stat label="Шинэ өргөдөл" value={summary.applicationsNew}>
          <div className={"caption " + s.muted}>Үзээгүй</div>
        </Stat>
        <Stat label="Зарын үзэлт" value={summary.jobViews}>
          <StatLink href="/employer/stats">Статистик</StatLink>
        </Stat>
      </div>
      {hireCheck && <HireCheck key={hireCheck.jobId} {...hireCheck} />}
      <div className={s.two}>
        <Notifications />
        <section className={"hr-card " + s.pad}>
          <h2 className="section-title">Зуучлалын ажилтанд бичих</h2>
          <p className={"body " + s.ink + " " + s.mt8}>
            Асуулт, хүсэлт, санал, гомдлоо бичнэ үү. Зөвхөн танд болон «ХҮСЭЛ HR»-ийн ажилтанд харагдана.
          </p>
          <div className={s.actions}>
            <ButtonLink variant="sec" icon={MessageCircle} href="/employer/messages">
              Мессеж бичих
            </ButtonLink>
          </div>
        </section>
      </div>
    </>
  );
}

function Stat({ label, value, children }: { label: string; value: number; children?: React.ReactNode }) {
  return (
    <div className={"hr-card " + s.stat}>
      <div className={"small " + s.muted}>{label}</div>
      <span className="stat">{formatNumber(value)}</span>
      {children}
    </div>
  );
}
function StatLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className={"hr-link small " + s.link + " " + s.statLink}>
      {children} <Icon icon={ArrowRight} size={14} />
    </Link>
  );
}

/** «Ажилтнаа авсан уу?»: зар 30 хоног болоход. Хариулсны дараа карт алга болно. */
function HireCheck({ jobId, jobTitle, daysActive }: NonNullable<EmployerStats["hireCheck"]>) {
  const update = useUpdateEmployerJobStatus();
  const toast = useToast();
  const [error, setError] = useState("");
  const send = async (hired: boolean) => {
    setError("");
    try {
      await update.mutateAsync({ id: jobId, ...(hired ? { action: "close", closeReason: "hired" } : { action: "extend" }) });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Алдаа гарлаа. Дахин оролдоно уу.");
      return false;
    }
    toast.show({ text: hired ? "Зар хаагдлаа" : "Зарыг 30 хоногоор сунгалаа" });
  };
  const reset = () => setError("");
  return (
    <section className={"hr-card " + s.pad} aria-labelledby="hire-check">
      <span className={"overline " + s.overline}>ХҮСЭЛ HR-ээс асуулт</span>
      <h2 className={"section-title " + s.mt4} id="hire-check">
        Ажилтнаа авсан уу?
      </h2>
      <p className={"body " + s.ink + " " + s.mt4}>
        «{jobTitle}» зар {daysActive} хоног болж байна. Ажилтнаа авмагц мэдэгдвэл зар хаагдаж, горилогчид хоосон
        хүлээхгүй.
      </p>
      <div className={s.actions}>
        <ConfirmDialog
          trigger={<Button icon={Check}>Авсан</Button>}
          tone="pri"
          title="Зарыг хаах уу?"
          description={`«${jobTitle}» зар хаагдаж, шинэ өргөдөл хүлээн авахгүй. Ирсэн өргөдлүүд хэвээр үлдэнэ.`}
          confirmLabel="Зарыг хаах"
          confirmingLabel="Хааж байна…"
          error={error}
          onOpenChange={reset}
          onConfirm={() => send(true)}
        />
        <ConfirmDialog
          trigger={<Button variant="sec">Аваагүй</Button>}
          tone="pri"
          title="Зарыг 30 хоногоор сунгах уу?"
          description={`«${jobTitle}» зар дахин 30 хоног үнэгүй үргэлжилнэ.`}
          confirmLabel="Сунгах"
          confirmingLabel="Сунгаж байна…"
          error={error}
          onOpenChange={reset}
          onConfirm={() => send(false)}
        />
      </div>
      <p className={"hr-hint " + s.mt8}>«Аваагүй» бол зар дахин 30 хоног үнэгүй үргэлжилнэ.</p>
    </section>
  );
}

function Notifications() {
  const query = useNotifications();
  const mark = useMarkNotificationsRead();
  const router = useRouter();
  return (
    <section className={"hr-card " + s.clip}>
      <div className={"hr-popover__head " + s.noticeHead}>
        <h2 className="section-title">Мэдэгдэл</h2>
        {!!query.data?.unreadCount && (
          <button type="button" className={"hr-link small " + s.link} disabled={mark.isPending} onClick={() => mark.mutate({ all: true })}>
            Бүгдийг уншсан болгох
          </button>
        )}
      </div>
      {query.isPending ? (
        <SkeletonItem />
      ) : query.isError ? (
        <ErrorState title="Мэдэгдэл ачаалж чадсангүй" onRetry={() => query.refetch()} />
      ) : query.data.items.length ? (
        query.data.items.slice(0, NOTIFICATIONS).map((item) => (
          <NotificationItem
            key={item.id}
            unread={!item.read}
            date={formatRelativeDate(item.createdAt, query.dataUpdatedAt)}
            onClick={() => {
              if (!item.read) mark.mutate({ ids: [item.id] });
              const href = safeNext(item.link);
              if (href) router.push(href);
            }}
          >
            {item.text}
          </NotificationItem>
        ))
      ) : (
        <EmptyState icon={Bell} title="Мэдэгдэл алга" text="Өргөдөл ирэх, зар нийтлэгдэхэд энд мэдэгдэнэ." />
      )}
    </section>
  );
}
