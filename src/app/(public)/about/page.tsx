import type { Metadata } from "next";
import { FileText, MessageCircle, Shield } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import styles from "@/components/pages/pages.module.css";
import { Button, ButtonLink } from "@/components/ui/Button";
import { contactInfo } from "@/config/legal";
import { cx } from "@/lib/cx";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Бидний тухай",
  description: "«ХҮСЭЛ HR» нь Монголын Борлуулагчдын Холбоо НҮТББ-ын дэргэдэх, борлуулалт, түгээлтийн салбарын мэргэшсэн хөдөлмөр зуучлал.",
  path: "/about",
});

const VALUES = [
  {
    title: "Шударга",
    text: "Талуудын талаарх бодит мэдээллийг харилцан хүргэж, хууль, ёс зүйд нийцэхгүй аливаа үйлдлийг дэмжихгүйгээр хоёр талд тэгш хандана.",
  },
  { title: "Зарчимч", text: "Үйл ажиллагаандаа тогтоосон журам, шаардлагыг бодит үндэслэлгүйгээр өөрчлөхгүй бөгөөд бүх талд адил мөрдөнө." },
  {
    title: "Зөвлөн дэмжих",
    text: "Зуучлалаар хязгаарлагдахгүй, зуучлал амжилттай болох нөхцөлийг бүрдүүлэхийн тулд ажил олгогч, ажил горилогч хоёрт зөвлөж, сургаж хөгжүүлнэ.",
  },
  {
    title: "Харилцан ашигтай",
    text: "Үйлчлүүлэгчдэд бодит үр өгөөж бий болгох замаар тохирсон төлбөрийн нөхцөлийг санал болгож, үйл ажиллагааныхаа хэвийн, тогтвортой байдлыг хангана.",
  },
  {
    title: "Хөгжил шинэчлэлт",
    text: "Судалгаа шинжилгээ, техник технологийн шинэчлэлд үндэслэн арга барил, үйлчилгээгээ тасралтгүй сайжруулж, шинэ, шинэлэг шийдлийг нэвтрүүлнэ.",
  },
];

/** `mailto:` зөвхөн бодит хаяг бол (орлуулагч `[ИМЭЙЛ]` холбоос биш). */
function mailHref(email: string): string | undefined {
  return /^[^\s@[\]]+@[^\s@[\]]+$/.test(email) ? `mailto:${email}` : undefined;
}

function webHref(url: string): string | undefined {
  return /^https?:\/\//.test(url) ? url : undefined;
}

function MaybeLink({ href, children }: { href: string | undefined; children: string }) {
  return href ? <a href={href}>{children}</a> : <>{children}</>;
}

/** Pub-About: алсын хараа, эрхэм зорилго, үнэт зүйл, холбоо барих, баримт бичиг. */
export default function AboutPage() {
  return (
    <>
      <PageHero
        overline="Бидний тухай"
        title="Хүсэл бүрийг биелэхэд тусална"
        lead="«ХҮСЭЛ HR» нь Монголын Борлуулагчдын Холбоо НҮТББ-ын дэргэдэх, борлуулалт, түгээлтийн салбарын мэргэшсэн хөдөлмөр зуучлал."
      />
      <div className={cx(styles.page, styles.stack, styles.g24)}>
        <div className={styles.grid2}>
          <section className={cx("hr-card", styles.pad)}>
            <span className={styles.num}>01</span>
            <h2 className={cx("section-title", styles.m0, styles.mt4)}>Алсын хараа</h2>
            <p className={cx("body", styles.ink3, styles.m0, styles.mt8)}>
              Үндэсний хэмжээнд ажил олгогч, ажил горилогчийн итгэлийг даасан, хүлээлтэд нийцсэн олон улсын түвшний хөдөлмөр
              зуучлал болох.
            </p>
          </section>
          <section className={cx("hr-card", styles.pad)}>
            <span className={styles.num}>02</span>
            <h2 className={cx("section-title", styles.m0, styles.mt4)}>Эрхэм зорилго</h2>
            <p className={cx("body", styles.ink3, styles.m0, styles.mt8)}>
              Ажил олгогч, ажил горилогч хоёр бие биенээ хурдан, зөв сонгох нөхцөлийг бүрдүүлснээр хугацаа алдалгүй, тогтвортой
              хөгжин хүсэл зорилгодоо хүрэхэд нь туслах.
            </p>
          </section>
        </div>

        <section>
          <span className={styles.num}>03</span>
          <h2 className={cx("section-title", styles.m0, styles.mt4)}>Үнэт зүйл, баримтлах зарчим</h2>
          <div className={cx(styles.grid3, styles.mt16)}>
            {VALUES.map((value) => (
              <div key={value.title} className={cx("hr-card", styles.pad)}>
                <h3 className={cx("card-title", styles.m0)}>{value.title}</h3>
                <p className={cx("small", styles.ink3, styles.m0, styles.mt8)}>{value.text}</p>
              </div>
            ))}
          </div>
        </section>

        <div className={styles.grid2}>
          <section id="help" className={cx("hr-card", styles.pad, styles.contractCard)} aria-labelledby="about-contact-title">
            <h2 id="about-contact-title" className={cx("section-title", styles.m0)}>
              Холбоо барих
            </h2>
            <dl className={cx(styles.kv, styles.m0, styles.mt16)}>
              <dt>Имэйл</dt>
              <dd>
                <MaybeLink href={mailHref(contactInfo.email)}>{contactInfo.email}</MaybeLink>
              </dd>
              <dt>Утас</dt>
              <dd>{contactInfo.phone}</dd>
              <dt>Facebook</dt>
              <dd>
                <MaybeLink href={webHref(contactInfo.facebook)}>{contactInfo.facebook}</MaybeLink>
              </dd>
              <dt>Хаяг</dt>
              <dd>{contactInfo.address}</dd>
            </dl>
            <div className={styles.mt16}>
              {/* TODO(4): Dlg-Help «Тусламж, санал хүсэлт» цонх. */}
              <Button variant="sec" icon={MessageCircle}>
                Санал хүсэлт илгээх
              </Button>
            </div>
          </section>
          <section className={cx("hr-card", styles.pad)}>
            <h2 className={cx("section-title", styles.m0)}>Баримт бичиг</h2>
            <p className={cx("body", styles.ink3, styles.m0, styles.mt8)}>
              Үйлчилгээ авахдаа зөвшөөрөх гэрээний гол нөхцөл, хувийн мэдээллийн хамгаалалт.
            </p>
            <div className={cx(styles.row, styles.gap8, styles.wrapx, styles.mt16)}>
              <ButtonLink href="/contracts" variant="sec" icon={FileText}>
                ХҮСЭЛ HR-ийн гэрээ
              </ButtonLink>
              <ButtonLink href="/privacy" variant="sec" icon={Shield}>
                Нууцлалын бодлого
              </ButtonLink>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
