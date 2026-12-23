import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Check, CircleAlert, Info, ShieldCheck } from "lucide-react";
import { cx } from "@/lib/cx";
import { Icon } from "@/components/ui/Icon";

/** warn анхдагч (`hr-notice`), бусад нь `hr-notice--<tone>`. */
export type NoticeTone = "warn" | "info" | "ok" | "bad";

/** Artboard-уудын дүрснүүд. Агуулгад илүү тохирох дүрсийг `icon`-оор солино (жишээ нь хянагдаж буйд `Clock`). */
const defaultIcons: Record<NoticeTone, LucideIcon> = {
  warn: ShieldCheck,
  info: Info,
  ok: Check,
  bad: CircleAlert,
};

export interface NoticeProps {
  tone?: NoticeTone;
  /** `hr-notice__title` (subhead). */
  title?: ReactNode;
  icon?: LucideIcon;
  /** preview 16px, artboard-ууд 20px. */
  iconSize?: 16 | 20;
  /**
   * Анхдагч нь live region биш (байнгын мэдэгдэл). Хэрэглэгчийн үйлдлийн дараах алдаанд `alert`
   * («Анкет илгээгдсэнгүй»), үр дүнгийн мэдэгдэлд `status` (ErrorState README).
   */
  role?: "alert" | "status";
  /** 1–2 өгүүлбэр (inline агуулга: `<b>`, холбоос). */
  children: ReactNode;
}

/** Хуудас, карт доторх байнгын мэдэгдэл (`hr-notice`). Түр зуурын үр дүнд Toast ашигла. */
export function Notice({ tone = "warn", title, icon, iconSize = 16, role, children }: NoticeProps) {
  return (
    <div className={cx("hr-notice", tone !== "warn" && `hr-notice--${tone}`)} role={role}>
      <Icon icon={icon ?? defaultIcons[tone]} size={iconSize} />
      <div>
        {title != null && <p className="hr-notice__title">{title}</p>}
        <span>{children}</span>
      </div>
    </div>
  );
}

export interface BannerProps {
  /** Жишээ нь офлайн үед `WifiOff`. */
  icon: LucideIcon;
  /** Офлайн баннер: `status` (ErrorState preview). */
  role?: "alert" | "status";
  children: ReactNode;
}

/** Хуудасны дээд хэсгийн бүтэн өргөнтэй мөр (`hr-banner`), жишээ нь «Интернэт холболт тасарлаа…». */
export function Banner({ icon, role, children }: BannerProps) {
  return (
    <div className="hr-banner" role={role}>
      <Icon icon={icon} />
      <span>{children}</span>
    </div>
  );
}
