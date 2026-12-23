"use client";
import { FileText, ListChecks, Lock, Scale, type LucideIcon } from "lucide-react";
import { openDialog } from "@/components/dialogs/Actions";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import s from "@/components/dashboard/Panel.module.css";

const services: { icon: LucideIcon; title: string; text: string; href?: string }[] = [
  {
    icon: Lock,
    title: "Хөдөлмөр зуучлалын тусгай үйлчилгээ",
    text: "Ажилтан хайж байгаагаа бусдад мэдэгдэлгүй, зуучлалын ажилтнаар дамжуулан хайна.",
    href: "/special-services",
  },
  {
    icon: ListChecks,
    title: "Сонгон шалгаруулалтын зөвлөмж",
    text: "Ярилцлага, сорилын практик зөвлөмж. Биечлэн хийж үзүүлэх, сургалтаар дадуулах.",
  },
  {
    icon: Scale,
    title: "Хөдөлмөрийн харилцааны зөвлөгөө",
    text: "Ажилтантай холбоотой асуудлыг хуулийн дагуу шийдвэрлэхэд тусална.",
  },
  {
    icon: FileText,
    title: "Хүний нөөцийн бодлогын баримт бичиг",
    text: "Дотоод журам, ажлын байрны тодорхойлолтыг зөв бүрдүүлэх.",
  },
];

export function EmployerExtra() {
  return (
    <>
      <section className={"hr-card " + s.pad}>
        <h1 className="section-title">Нэмэлт үйлчилгээ</h1>
        <p className={"small " + s.muted + " " + s.mt4}>
          Зар, горилогчийн сангаас гадна «ХҮСЭЛ HR»-ийн мэргэжлийн үйлчилгээ. Үнийн саналыг зуучлалын ажилтнаас авна.
        </p>
      </section>
      <div className={s.cards}>
        {services.map(({ icon, title, text, href }) => (
          <section key={title} className={"hr-card " + s.pad}>
            <span className={s.icon}>
              <Icon icon={icon} size={20} />
            </span>
            <h2 className={"card-title " + s.mt12}>{title}</h2>
            <p className={"small " + s.muted + " " + s.mt4}>{text}</p>
            <div className={s.actions}>
              {href ? (
                <ButtonLink variant="sec" size="sm" href={href}>
                  Хүсэлт гаргах
                </ButtonLink>
              ) : (
                <Button variant="sec" size="sm" aria-label={`Холбогдох: ${title}`} onClick={openDialog("help")}>
                  Холбогдох
                </Button>
              )}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
