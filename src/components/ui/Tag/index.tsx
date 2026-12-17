import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { X } from "lucide-react";
import { cx } from "@/lib/cx";
import { Icon } from "@/components/ui/Icon";

/** Өнгө бүр текстээрээ утгаа давхар хэлнэ (зөвхөн өнгөөр ялгахгүй). */
export type TagTone = "default" | "urgent" | "new" | "info" | "supporter" | "ok" | "warn" | "bad" | "outline";

export interface TagProps {
  tone?: TagTone;
  /** sm 20px: зөвхөн зарын гарчгийн дэргэд («Яаралтай», «Шинэ»). md 24px анхдагч. */
  size?: "sm" | "md";
  /** Жишээ нь «Дэмжигч» дээр `Award` (12px, bundle.css). */
  icon?: LucideIcon;
  /** Төлвийн цэг (`hr-status`): StatusBadge ашиглана. */
  dot?: boolean;
  children: ReactNode;
}

/** Товших боломжгүй шошго (`hr-tag`). */
export function Tag({ tone = "default", size = "md", icon, dot, children }: TagProps) {
  return (
    <span
      className={cx(
        "hr-tag",
        size === "sm" && "hr-tag--sm",
        tone !== "default" && `hr-tag--${tone}`,
        dot && "hr-status",
      )}
    >
      {icon && <Icon icon={icon} size={12} />}
      {children}
    </span>
  );
}

export interface ChipProps {
  children: ReactNode;
  /** Хасах товчны нэр: юуг хасахыг нэрлэнэ («Баянзүрх дүүрэг шүүлтүүрийг хасах»). */
  removeLabel: string;
  onRemove?: () => void;
}

/** Сонгосон шүүлтүүр (`hr-chip`), 32px хасах товчтой (товших талбай 44px). */
export function Chip({ children, removeLabel, onRemove }: ChipProps) {
  return (
    <span className="hr-chip">
      {children}
      <button type="button" className="hr-chip__remove" aria-label={removeLabel} onClick={onRemove}>
        <Icon icon={X} size={14} />
      </button>
    </span>
  );
}
