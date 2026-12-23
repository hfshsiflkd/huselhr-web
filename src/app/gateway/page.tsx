import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { Icon } from "@/components/ui/Icon";
import { association } from "@/config/site";
import { cx } from "@/lib/cx";
import { pageMetadata } from "@/lib/seo/site";
import styles from "./gateway.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Орох хэсгээ сонгоно уу",
  description: `${association.name} ба ХҮСЭЛ HR хөдөлмөр зуучлалын нэгдсэн нүүр.`,
  path: "/gateway",
});

/**
 * Gateway (Gateway-D, Gateway-M): Холбооны сайт ба ХҮСЭЛ HR-ийн аль нэгийг сонгох. Сайтын толгой, доод цэсгүй
 * (D-001: доод цэсгүй утасны хуудас). Холбооны хаяг нь `src/config/site.ts`-ийн орлуулагч.
 */
export default function GatewayPage() {
  return (
    <div className={styles.gw}>
      <header className={styles.head}>
        <h1 className={cx("body-strong", styles.headTitle)}>Орох хэсгээ сонгоно уу</h1>
      </header>
      <main id="main" tabIndex={-1} className={styles.main}>
        <section className={cx(styles.section, styles.dark, "hr-on-dark")} aria-labelledby="gw-a">
          <div className={styles.inner}>
            <div className={cx(styles.logo, styles.logoBox)}>
              <Image src="/brand/logo-masp.jpg" alt={`${association.name}ны лого`} width={60} height={57} />
            </div>
            <span className={cx("overline", styles.overline, styles.overlineGold)}>
              Мэргэжлийн холбоо · {association.foundedYear} оноос
            </span>
            <h2 id="gw-a" className={cx("page-title", styles.title, styles.titleDark)}>
              {association.name}
            </h2>
            <p className={cx("body-lg", styles.lead, styles.leadDark)}>
              Борлуулалт, түгээлтийн менежмент, үйл ажиллагааны тогтолцоогоо сайжруулах зөвлөх үйлчилгээ, сургалт.
            </p>
            <ul className={styles.list}>
              <li>Зөвлөх үйлчилгээ</li>
              <li>Мэргэжлийн сургалт, чадамжийн гэрчилгээ</li>
              <li>Хуулийн зөвлөгөө</li>
            </ul>
            <a
              className={cx("hr-btn hr-btn--gold hr-btn--lg", styles.cta)}
              href={association.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Холбооны сайт руу орох <Icon icon={ExternalLink} size={18} />
              <span className="hr-sr"> (шинэ цонхонд нээгдэнэ)</span>
            </a>
            <span className={cx("caption", styles.caption)}>{association.url}</span>
          </div>
        </section>
        <section className={cx(styles.section, styles.warm)} aria-labelledby="gw-b">
          <div className={styles.inner}>
            <Image className={styles.logo} src="/brand/logo-huselhr.png" alt="" width={72} height={72} priority />
            <span className={cx("overline", styles.overline, styles.overlineWarm)}>Хөдөлмөр зуучлал</span>
            <h2 id="gw-b" className={cx("page-title", styles.title, styles.titleBrand)}>
              ХҮСЭЛ <span>HR</span>
            </h2>
            <p className={cx("body-lg", styles.lead)}>
              Борлуулалт, түгээлтийн салбарын мэргэшсэн хөдөлмөр зуучлал. Хүсэл бүрийг биелэхэд тусална.
            </p>
            <ul className={cx(styles.list, styles.listWarm)}>
              <li>Ажлын зар хайх, анкет илгээх</li>
              <li>Ажилд авах зар оруулах, горилогчийн сан</li>
              <li>Хөдөлмөр зуучлалын тусгай үйлчилгээ</li>
            </ul>
            <Link className={cx("hr-btn hr-btn--cta hr-btn--lg", styles.cta)} href="/">
              ХҮСЭЛ HR руу орох <Icon icon={ArrowRight} size={18} />
            </Link>
          </div>
        </section>
      </main>
      <footer className={cx("small", styles.foot)}>
        <span>
          © {association.foundedYear}–2026 {association.name} НҮТББ
        </span>
        <span>{association.city}</span>
        <a href={`mailto:${association.email}`}>{association.email}</a>
      </footer>
    </div>
  );
}
