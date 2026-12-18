import type { Metadata } from "next";
import { Building2, User, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { PageHero } from "@/components/layout/PageHero";
import styles from "@/components/pages/pages.module.css";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Tag } from "@/components/ui/Tag";
import {LoginLink} from "@/components/auth/context";
import { postJobHref, registerHref } from "@/config/nav";
import { cx } from "@/lib/cx";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Үйлчилгээ",
  description: "Ажил горилогч, ажил олгогч хоёр талд зориулсан хөдөлмөр зуучлал, зөвлөгөө, сургалтын үйлчилгээ.",
  path: "/services",
});

interface Service {
  title: string;
  text: string;
  action?: ReactNode;
}

const link = (href: string, label: string) => (
  <ButtonLink href={href} variant="sec" size="sm">
    {label}
  </ButtonLink>
);

const SEEKER_SERVICES: Service[] = [
  // TODO(4): «Бүртгүүлэх» → Dlg-Register.
  { title: "Ажлын зар, анкет", text: "Зар хайх, шүүх, анкетаа илгээх. Товч бүртгэл эсвэл бүрэн анкет.", action: link(registerHref, "Бүртгүүлэх") },
  {
    title: "Хөдөлмөр зуучлалын тусгай үйлчилгээ",
    text: "Ажил хайж байгаагаа бусдад мэдэгдэлгүй, бидээр дамжуулан ажил хайна. Нэмэлт төлбөртэй.",
    action: link("/special-services", "Дэлгэрэнгүй"),
  },
  {
    title: "Сургалтын үйлчилгээ",
    text: "Ур чадвараа дээшлүүлэх сургалт. Шалгалт өгч тэнцвэл Монголын Борлуулагчдын Холбооны гэрчилгээ олгоно.",
    action: <Tag>Тун удахгүй</Tag>,
  },
  {
    title: "Сэтгэл зүйн зөвлөх үйлчилгээ",
    text: "Ажлын харилцаа, стресс, ажлаас халшрах, ажлаас халагдсаны дараах хүндрэлд мэргэжлийн сэтгэл зүйчийн нууцлалтай зөвлөгөө.",
    action: <Tag>Тун удахгүй</Tag>,
  },
  {
    title: "Карьер төлөвлөлтийн зөвлөмж",
    text: "Ажил мэргэжлийн зорилгоо тодорхойлж, хөгжлийн төлөвлөгөө гаргахад тусална.",
    action: <Tag>Удахгүй</Tag>,
  },
  {
    title: "Хөдөлмөрийн харилцааны зөвлөгөө",
    text: "Ажил олгогчтой холбоотой асуудлаа хуулийн дагуу шийдвэрлэхэд зөвлөнө.",
    action: <Tag>Удахгүй</Tag>,
  },
];

const EMPLOYER_SERVICES: Service[] = [
  { title: "Ажилд авах зар байршуулах", text: "Ажлын байр тус бүрээр. Зар нийтлэгдсэн өдрөөс 30 хоног хүчинтэй.", action: link(postJobHref, "Зар оруулах") },
  {
    title: "Горилогчийн сангаас хайх эрх",
    text: "Эрхийг байгууллагад нэг удаа олгоно. Хүчинтэй хугацаандаа бүх ажил мэргэжлээр хайна.",
    action: <LoginLink variant="sec" size="sm" audience="employer"/>,
  },
  {
    title: "Хөдөлмөр зуучлалын тусгай үйлчилгээ",
    text: "Ажилтан хайж байгаагаа одоогийн ажилтан болон бусдад мэдэгдэлгүй хайна.",
    action: link("/special-services", "Дэлгэрэнгүй"),
  },
  {
    title: "Сонгон шалгаруулалтын зөвлөмж",
    text: "Хүний нөөц сонгон шалгаруулах процессын практик зөвлөмж: биечлэн хийж үзүүлэх, сургалтаар дадуулах.",
  },
  {
    title: "Хөдөлмөрийн харилцааны зөвлөгөө",
    text: "Хэцүү ажилтантай холбоотой асуудлыг хуулийн дагуу шийдвэрлэхэд тусална. Нэг маргааны хоёр талд зэрэг зөвлөгөө өгөхгүй.",
  },
  {
    title: "Хүний нөөцийн бодлогын баримт бичиг",
    text: "Баримт бичгээ зөв бүрдүүлснээр ажилтантай холбоотой маргаанаас урьдчилан сэргийлнэ.",
  },
];

function ServiceCard({
  id,
  icon,
  overline,
  title,
  note,
  services,
}: {
  id: string;
  icon: LucideIcon;
  overline: string;
  title: string;
  note: string;
  services: Service[];
}) {
  return (
    <section className={cx("hr-card", styles.clip)} aria-labelledby={id}>
      <div className={styles.cardHead}>
        <div className={cx(styles.row, styles.gap12)}>
          <span className={styles.ic}>
            <Icon icon={icon} size={20} />
          </span>
          <div>
            <span className={cx("overline", styles.cardOverline)}>{overline}</span>
            <h2 id={id} className={cx("section-title", styles.m0)}>
              {title}
            </h2>
          </div>
        </div>
        <p className={cx("small", styles.muted, styles.m0, styles.mt12)}>{note}</p>
      </div>
      <ul className={cx(styles.list, styles.serviceList)}>
        {services.map((service) => (
          <li key={service.title}>
            <div className={styles.grow}>
              <h3 className={cx("body-strong", styles.m0)}>{service.title}</h3>
              <p className={cx("small", styles.muted, styles.m0, styles.mt4)}>{service.text}</p>
            </div>
            <div className={styles.serviceAction}>{service.action}</div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Pub-Services: ажил горилогч, ажил олгогчид үзүүлэх үйлчилгээ. */
export default function ServicesPage() {
  return (
    <>
      <PageHero
        overline="Үйлчилгээ"
        title="Ажлын зараас гадна таны асуудлыг шийдэхэд тусална"
        lead="Ажил горилогч, ажил олгогч хоёр талд зориулсан хөдөлмөр зуучлал, зөвлөгөө, сургалтын үйлчилгээ."
      />
      <div className={styles.page}>
        <div className={cx(styles.grid2, styles.alignStart)}>
          <ServiceCard
            id="services-seekers"
            icon={User}
            overline="Ажил горилогчид"
            title="Ажил горилогчид үзүүлэх үйлчилгээ"
            note="Ердийн зуучлалд ажил горилогчоос төлбөр авахгүй."
            services={SEEKER_SERVICES}
          />
          <ServiceCard
            id="services-employers"
            icon={Building2}
            overline="Ажил олгогчид"
            title="Ажил олгогчид үзүүлэх үйлчилгээ"
            note="Нээлтийн хугацаанд үйлчилгээ үнэгүй. Төлбөртэй болох тухай 1 сарын өмнө мэдэгдэнэ."
            services={EMPLOYER_SERVICES}
          />
        </div>
      </div>
    </>
  );
}
