import type { Metadata } from "next";
import { CircleCheck, FileText, Inbox, Megaphone, type LucideIcon } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { CheckList, ContractLink } from "@/components/pages/CheckList";
import { EmployerRegistrationForm } from "@/components/pages/EmployerRegistrationForm";
import styles from "@/components/pages/pages.module.css";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Notice } from "@/components/ui/Notice";
import { loginHref } from "@/config/nav";
import { cx } from "@/lib/cx";
import { getTaxonomies } from "@/lib/data/public";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Ажил олгогчид",
  description: "Байгууллагаа бүртгүүлээд, ажлын байрны захиалга, зарууд, ирсэн өргөдлөө нэг самбараас удирдана.",
  path: "/employers",
});

const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: FileText, title: "1. Зар бөглөх", text: "Ажлын байр бүрд нэршил, хүний тоо, байршил, цалин, ажлын нөхцөл, шаардлагаа бөглөнө." },
  { icon: Megaphone, title: "2. Нийтлэх", text: "Зуучлалын ажилтан шалгаад нийтэлнэ. Зар 30 хоног хүчинтэй." },
  { icon: Inbox, title: "3. Өргөдөл хүлээн авах", text: "Ирсэн өргөдөл болон горилогчийн сангийн тохирох горилогчид нэг жагсаалтад." },
];

const KEY_TERMS = [
  "Зар нийтлэгдсэн өдрөөс 30 хоног хүчинтэй.",
  "30 дахь хоногт ажилтнаа аваагүй бол зар дахин 30 хоног үнэгүй үргэлжилнэ.",
  "Горилогчийн сангаас хайх эрхийг байгууллагад хугацаагаар олгоно.",
  "Горилогчийн мэдээллийг зөвхөн ажилтан сонгоход ашиглана.",
];

/** Pub-Employers: ажил олгогчдод зориулсан танилцуулга ба байгууллагын бүртгэл. */
export default async function EmployersPage() {
  const { industries } = await getTaxonomies();
  return (
    <>
      <PageHero
        overline="Ажил олгогчид"
        title="Ажилтнаа борлуулалт, түгээлтийн мэргэшсэн зуучлалаар олоорой"
        lead="Байгууллагаа нэг удаа бүртгүүлээд, ажлын байрны захиалга, зарууд, ирсэн өргөдлөө нэг самбараас удирдана."
      />
      <div className={cx(styles.page, styles.stack, styles.g24)}>
        <div className={styles.grid3}>
          {STEPS.map((step) => (
            <div key={step.title} className={cx("hr-card", styles.pad)}>
              <span className={styles.ic}>
                <Icon icon={step.icon} size={20} />
              </span>
              <div className={cx("card-title", styles.mt12)}>{step.title}</div>
              <p className={cx("small", styles.muted, styles.mt4, styles.m0)}>{step.text}</p>
            </div>
          ))}
        </div>

        <Notice tone="ok" title="Нээлтийн хугацаанд үйлчилгээ үнэгүй" icon={CircleCheck} iconSize={20}>
          Шинэ байгууллага бүртгүүлэхэд зуучлалын ажилтан холбогдож байгууллагыг баталгаажуулна. Баталгаажсаны дараа зар
          нийтлэгдэнэ.
        </Notice>

        <div className={styles.split}>
          <section className={cx("hr-card", styles.pad, styles.splitMain)} aria-labelledby="employer-register-title">
            <h2 id="employer-register-title" className={cx("section-title", styles.m0)}>
              Байгууллага бүртгүүлэх
            </h2>
            <p className={cx("small", styles.muted, styles.mt4, styles.m0)}>
              Дараа нь регистрийн дугаараараа нэвтэрнэ. Нэвтрэх бүрд энд бичсэн утсанд нэг удаагийн код очно.
            </p>
            <EmployerRegistrationForm industries={industries} />
          </section>

          <aside className={cx("hr-card", styles.pad, styles.splitAside)} aria-labelledby="employer-login-title">
            <h2 id="employer-login-title" className={cx("card-title", styles.m0)}>
              Бүртгэлтэй юу?
            </h2>
            <p className={cx("small", styles.muted, styles.mt4, styles.m0)}>Регистрийн дугаараараа нэвтэрч самбартаа орно.</p>
            {/* TODO(4): Нэвтрэх цонх (Dlg-Login, ажил олгогч). */}
            <div className={styles.btnTop}>
              <ButtonLink href={loginHref} variant="sec" block>
                Нэвтрэх
              </ButtonLink>
            </div>
            <h2 className={cx("card-title", styles.asideHeading)}>Гэрээний гол нөхцөл</h2>
            <div className={styles.mt8}>
              <CheckList items={KEY_TERMS} />
            </div>
            <ContractLink href="/contracts#employer" />
          </aside>
        </div>
      </div>
    </>
  );
}
