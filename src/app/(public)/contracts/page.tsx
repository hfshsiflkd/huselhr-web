import type { Metadata } from "next";
import { CircleAlert } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { CheckList } from "@/components/pages/CheckList";
import styles from "@/components/pages/pages.module.css";
import { Notice } from "@/components/ui/Notice";
import { Tag } from "@/components/ui/Tag";
import { contracts } from "@/config/legal";
import { cx } from "@/lib/cx";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "ХҮСЭЛ HR-ийн гэрээ",
  description: "Бүртгүүлэх, хүсэлт илгээх үед зөвшөөрч буй гэрээнүүдийн гол нөхцөл.",
  path: "/contracts",
});

/** Pub-Contracts: гэрээ бүрийн хувилбар, хүчинтэй огноо (`src/config/legal.ts`), гол нөхцөл. */
export default function ContractsPage() {
  return (
    <>
      <PageHero
        overline="Баримт бичиг"
        title="ХҮСЭЛ HR-ийн гэрээ"
        lead="Бүртгүүлэх, хүсэлт илгээх үед зөвшөөрч буй гэрээнүүдийн гол нөхцөл. Зөвшөөрсөн огноо, цаг, хувилбарыг бүртгэж, гэрээний хуулбарыг таны имэйлд илгээнэ."
      />
      <div className={cx(styles.page, styles.narrow, styles.stack, styles.g16)}>
        <Notice title="Хуульчийн хяналт хүлээгдэж байна" icon={CircleAlert} iconSize={20}>
          Доорх нөхцөлүүд нь ноорог. [АЛБАН ЁСНЫ НЭР], [РЕГИСТР], [ХАЯГ]-ийг нөхөж, хуульчаар батлуулсны дараа нийтэлнэ.
        </Notice>
        {contracts.map((contract) => (
          <section key={contract.id} id={contract.id} className={cx("hr-card", styles.pad, styles.contractCard)} aria-labelledby={`${contract.id}-title`}>
            <div className={cx(styles.row, styles.between, styles.wrapx, styles.gap8)}>
              <h2 id={`${contract.id}-title`} className={cx("section-title", styles.m0)}>
                {contract.title}
              </h2>
              <Tag>{contract.code}</Tag>
            </div>
            <p className={cx("caption", styles.muted, styles.m0, styles.mt4)}>
              Хүчинтэй: {contract.effectiveDate} · Хувилбар {contract.code}
            </p>
            <div className={styles.mt12}>
              <CheckList items={contract.terms} />
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
