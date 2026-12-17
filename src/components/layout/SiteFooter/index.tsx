import Image from "next/image";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Icon } from "@/components/ui/Icon";
import { footerColumns } from "@/config/nav";
import styles from "./SiteFooter.module.css";

/** Сайтын хөл. Server Component. Холбоо барих мэдээлэл `[..]` орлуулагчаар үлдэнэ. */
export function SiteFooter() {
  return (
    <footer className={styles.ftr}>
      <div className={styles.wrap}>
        <div className={styles.top}>
          <Link className={styles.logo} href="/">
            <Image className={styles.logoImg} src="/brand/logo-huselhr.png" alt="" width={40} height={40} />
            <span className="wordmark">
              ХҮСЭЛ <span className={styles.hr}>HR</span>
            </span>
          </Link>
          <span className={`body-strong ${styles.motto}`}>Хүсэл бүрийг биелэхэд тусална</span>
        </div>

        <div className={styles.cols}>
          {footerColumns.map((column) => (
            <div key={column.title}>
              <h2 className={styles.colTitle}>{column.title}</h2>
              <ul className={styles.col}>
                {column.links.map((link) => (
                  <li key={link.label}>
                    {"text" in link ? (
                      <span>{link.label}</span>
                    ) : link.external ? (
                      <a href={link.href} target="_blank" rel="noopener noreferrer">
                        {link.label}
                        <Icon icon={ExternalLink} size={14} />
                        <span className="hr-sr"> (шинэ цонх)</span>
                      </a>
                    ) : link.href.startsWith("/") ? (
                      <Link href={link.href}>{link.label}</Link>
                    ) : (
                      <a href={link.href}>{link.label}</a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className={styles.bot}>
          <span>
            © [ҮҮСГЭСЭН ОН]–2026 Монголын Борлуулагчдын Холбоо НҮТББ. ХҮСЭЛ HR нь Холбооны дэргэдэх хөдөлмөр зуучлал.
          </span>
          <span>Улаанбаатар хот</span>
        </div>
      </div>
    </footer>
  );
}
