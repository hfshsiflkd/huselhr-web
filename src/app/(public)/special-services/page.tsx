import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { CheckList, ContractLink } from "@/components/pages/CheckList";
import { SpecialRequestForm } from "@/components/pages/SpecialRequestForm";
import styles from "@/components/pages/pages.module.css";
import { cx } from "@/lib/cx";
import { getTaxonomies } from "@/lib/data/public";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Хөдөлмөр зуучлалын тусгай үйлчилгээ",
  description: "Ажил эсвэл ажилтан хайж байгаагаа гуравдагч этгээдэд мэдэгдэлгүй, хоёр талыг нууцлалтайгаар холбон зуучилна.",
  path: "/special-services",
});

const STEPS = [
  { title: "Хүсэлтээ бүртгүүлэх", text: "Ажил горилогч, ажил олгогч" },
  { title: "Ашиг сонирхлын зөрчил шалгах", text: "Одоогийн болон өмнөх ажил олгогч, ажилтантай холбохгүй" },
  { title: "Хоёр талын хүслийг тулгах", text: "Хамгийн сайн нийцэлтэй талыг сонгоно" },
  { title: "Хоёр талтай тус тусад нь ярих", text: "Нөхцөлийг тодруулна" },
  { title: "Хоёулаа зөвшөөрвөл уулзуулах", text: "Шийдвэрийг та өөрөө гаргана" },
];

const KEY_TERMS = [
  "Нэр, байгууллагын мэдээлэл сайтад нийтлэгдэхгүй, зөвхөн зуучлалын ажилтан харна.",
  "Холбохоос өмнө ашиг сонирхлын зөрчлийг шалгана.",
  "Хоёр тал хоёулаа зөвшөөрсөн тохиолдолд л уулзуулна.",
  "Үйлчилгээ нэмэлт төлбөртэй. Төлбөрийг зуучлалын ажилтантай тохирно.",
  "Хүсэлт 30 хоног хүчинтэй. Сунгаагүй хүсэлт хасагдана.",
  "Ажилд авах, орох шийдвэр, түүний үр дагаврыг зуучлал хариуцахгүй.",
];

/** Pub-Special, Pub-Special-Sent: хөдөлмөр зуучлалын тусгай үйлчилгээний явц ба хүсэлтийн маягт. */
export default async function SpecialServicesPage() {
  const { professions, industries, contactTimes } = await getTaxonomies();
  return (
    <>
      <PageHero
        overline="ХҮСЭЛ HR · Тусгай үйлчилгээ"
        title="Хөдөлмөр зуучлалын тусгай үйлчилгээ"
        lead="Ажил хайж байгаагаа эсвэл ажилтан хайж байгаагаа гуравдагч этгээдэд мэдэгдэхийг хүсэхгүй бол «ХҮСЭЛ HR» хоёр талыг нууцлалтайгаар холбон зуучилна."
      />
      <div className={cx(styles.page, styles.stack, styles.g24)}>
        <section aria-labelledby="special-steps-title">
          <h2 id="special-steps-title" className={cx("section-title", styles.m0)}>
            Үйлчилгээний явц
          </h2>
          <ol className={cx(styles.steps, styles.mt12)}>
            {STEPS.map((step, index) => (
              <li key={step.title} className={cx("hr-card", styles.padSm)}>
                <span className={styles.num}>{String(index + 1).padStart(2, "0")}</span>
                <div className={cx("body-strong", styles.mt4)}>{step.title}</div>
                <div className={cx("small", styles.muted, styles.mt4)}>{step.text}</div>
              </li>
            ))}
          </ol>
          <p className={cx("small", styles.muted, styles.m0, styles.mt12)}>
            Зуучлалын ажилтан таны хүсэлтэд тохирох талыг тусгайлан хайж, нууцлалыг хангаж холбодог тул нэмэлт төлбөртэй.
            Төлбөрийн мэдээллийг зуучлалын ажилтнаас авна.
          </p>
        </section>

        <div className={styles.split}>
          <section className={cx("hr-card", styles.pad, styles.splitMain)} aria-labelledby="special-request-title">
            <SpecialRequestForm options={{ professions, industries, contactTimes }} />
          </section>
          <div className={styles.splitAside}>
            <aside className={cx("hr-card", styles.pad)} aria-labelledby="special-terms-title">
              <h2 id="special-terms-title" className={cx("card-title", styles.m0)}>
                Тусгай үйлчилгээний гэрээний гол нөхцөл
              </h2>
              <div className={styles.mt8}>
                <CheckList items={KEY_TERMS} />
              </div>
              <ContractLink href="/contracts#special" className={styles.mt12} />
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
