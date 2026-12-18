import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import styles from "@/components/pages/pages.module.css";
import { contactInfo, privacyPolicy } from "@/config/legal";
import { cx } from "@/lib/cx";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Нууцлалын бодлого",
  description: "Үйлчлүүлэгчийн хувийн мэдээллийг хэрхэн цуглуулж, ашиглаж, хамгаалах тухай.",
  path: "/privacy",
});

const SECTIONS = [
  {
    id: "controller",
    title: "Мэдээлэл хариуцагч",
    text: "Ажлын байрны захиалга, ажил горилогчийн анкет, хөдөлмөр зуучлалын тусгай үйлчилгээний мэдээллийг «ХҮСЭЛ HR» хариуцна. «ХҮСЭЛ HR» нь Монголын Борлуулагчдын Холбоо НҮТББ-ын дэргэдэх хөдөлмөр зуучлал. Бусад мэдээллийг Монголын Борлуулагчдын Холбоо хариуцна.",
  },
  {
    id: "collected",
    title: "Цуглуулах мэдээлэл",
    text: "Ажлын байрны захиалгаар: байгууллагын нэр, регистрийн дугаар, үйл ажиллагааны чиглэл, холбогдох хүний нэр, албан тушаал, утас, имэйл, ажлын байрны мэдээлэл, гэрээ зөвшөөрсөн огноо, цаг, хувилбар. Ажил горилогчийн анкетаар: овог, нэр, төрсөн он, хүйс, утас, имэйл, оршин суугаа газар, боловсрол, ажлын түүх, ур чадвар, хайж буй ажил, гэрээ зөвшөөрсөн огноо, цаг, хувилбар.",
  },
  {
    id: "purpose",
    title: "Зориулалт",
    text: "Хүсэлтэд хариу өгөх, анкетыг зөвшөөрлөөр нь хайж буй албан тушаалд нь ажилтан авах «ХҮСЭЛ HR»-тай гэрээ байгуулсан ажил олгогчид харуулах, тусгай үйлчилгээнд хоёр талыг ашиг сонирхлын зөрчилгүйгээр холбох. Өөр зорилгоор ашиглахгүй.",
  },
  {
    id: "retention",
    title: "Хадгалах хугацаа",
    text: "Хөдөлмөр зуучлалын бүртгэл, анкет, зар, сонгон шалгаруулалтын төлвийг архивт Холбооны үйл ажиллагаа явагдаж байх хугацаанд хадгална. Бусад мэдээллийг та устгуулах хүсэлт гаргах хүртэл хадгална.",
  },
  {
    id: "rights",
    title: "Таны эрх",
    text: `Мэдээллээ харах, засах, устгуулах, зөвшөөрлөө буцаах хүсэлтийг самбарын «Тохиргоо» хэсгээс эсвэл ${contactInfo.email} хаягаар гаргана.`,
  },
  {
    id: "archive",
    title: "Хөдөлмөр зуучлалын архив",
    text: "Үйл ажиллагааны түүх хөтлөх, хуульд заасан шаардлагад хариу өгөх, хүнийг тодорхойлох боломжгүй тоон статистик гаргах зорилготой. Эрх бүхий байгууллага хуульд заасан үндэслэлээр шаардсан тохиолдолд л мэдээллийг гаргаж өгнө.",
  },
];

/** Pub-Privacy: хувилбар, хүчинтэй огноо (`src/config/legal.ts`), агуулгын жагсаалт (утсанд нуугдана). */
export default function PrivacyPage() {
  return (
    <>
      <PageHero
        overline="Баримт бичиг"
        title="Нууцлалын бодлого"
        lead={`Үйлчлүүлэгчийн хувийн мэдээллийг хэрхэн цуглуулж, ашиглаж, хамгаалах тухай. Хүчинтэй: ${privacyPolicy.effectiveDate} · Хувилбар ${privacyPolicy.version}.`}
      />
      <div className={styles.page}>
        <div className={styles.split}>
          <nav className={cx("hr-card", styles.pad, styles.toc, styles.hideMobile)} aria-label="Агуулга">
            <div className="subhead">Агуулга</div>
            <div className={styles.mt8}>
              {SECTIONS.map((section) => (
                <a key={section.id} href={`#${section.id}`} className={cx("small", styles.tocLink)}>
                  {section.title}
                </a>
              ))}
            </div>
          </nav>
          <div className={cx("hr-card", styles.pad, styles.stack, styles.g24, styles.docBody)}>
            {SECTIONS.map((section) => (
              <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`}>
                <h2 id={`${section.id}-title`} className={cx("section-title", styles.m0)}>
                  {section.title}
                </h2>
                <p className={cx("body", styles.ink2, styles.m0, styles.mt8)}>{section.text}</p>
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
