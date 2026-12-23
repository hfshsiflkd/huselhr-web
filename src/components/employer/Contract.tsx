"use client";
import { Banknote, CircleCheck, Download, FileText } from "lucide-react";
import { PanelError, PanelLoading } from "@/components/dashboard/PanelState";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Notice } from "@/components/ui/Notice";
import { useToast } from "@/components/ui/Toast";
import { contractById } from "@/config/legal";
import { useDownload, useEmployerOrg } from "@/lib/api/queries/employer";
import { formatDate, formatDateTime } from "@/lib/format/date";
import s from "@/components/dashboard/Panel.module.css";

const { id, title } = contractById("employer");

export function EmployerContract() {
  const { data: org, isPending, refetch } = useEmployerOrg();
  const file = useDownload();
  const toast = useToast();
  if (isPending) return <PanelLoading title="Гэрээ, төлбөр" />;
  if (!org) return <PanelError retry={() => refetch()} />;
  const { contract, poolAccess, billing } = org;
  return (
    <>
      <section className={"hr-card " + s.pad}>
        <h1 className="section-title">Гэрээ, төлбөр</h1>
        {billing.freePeriod && (
          <div className={s.mt16}>
            <Notice tone="ok" icon={CircleCheck} iconSize={20} title="Нээлтийн хугацаанд үйлчилгээ үнэгүй">
              Төлбөртэй болох тухай 1 сарын өмнө имэйлээр мэдэгдэнэ. Дараагийн сараас эхлэн нэхэмжлэхийг автоматаар
              илгээнэ.
            </Notice>
          </div>
        )}
        <dl className={"body " + s.kv + " " + s.mt16}>
          <dt>Гэрээ</dt>
          <dd>
            {title} · {contract.contractCode}
          </dd>
          <dt>Зөвшөөрсөн</dt>
          <dd>
            {formatDateTime(contract.acceptedAt)}
            {contract.acceptedBy && <> · {contract.acceptedBy}</>}
          </dd>
          <dt>Горилогчийн сангийн эрх</dt>
          <dd>{poolAccess.active && poolAccess.until ? `${formatDate(poolAccess.until)} хүртэл` : "Идэвхгүй"}</dd>
          <dt>Нэхэмжлэх илгээх имэйл</dt>
          <dd>{billing.invoiceEmail ?? org.email}</dd>
        </dl>
        <div className={s.actions}>
          <ButtonLink variant="sec" icon={FileText} href={`/contracts#${id}`}>
            Гэрээг үзэх
          </ButtonLink>
          <Button
            variant="ghost"
            icon={Download}
            loading={file.isPending}
            loadingText="Татаж байна…"
            onClick={() =>
              file.mutate(
                { path: "/employer/org/contract", fileName: `geree-${formatDate(contract.acceptedAt)}.pdf` },
                { onError: () => toast.show({ tone: "error", text: "Гэрээг татаж чадсангүй. Дахин оролдоно уу." }) },
              )
            }
          >
            PDF татах
          </Button>
        </div>
      </section>
      <section className={"hr-card " + s.pad}>
        <EmptyState
          headingLevel={2}
          icon={Banknote}
          title="Нэхэмжлэх алга"
          text="Нээлтийн хугацаанд нэхэмжлэх үүсэхгүй. Төлбөртэй болсны дараа энд харагдана."
        />
      </section>
    </>
  );
}
