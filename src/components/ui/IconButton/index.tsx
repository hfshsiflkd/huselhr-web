import type { ComponentPropsWithRef } from "react";
import type { LucideIcon } from "lucide-react";
import { Icon } from "@/components/ui/Icon";
import { Badge, type BadgeProps } from "@/components/ui/Badge";

export interface IconButtonProps
  extends Omit<ComponentPropsWithRef<"button">, "className" | "style" | "children" | "aria-label"> {
  icon: LucideIcon;
  /** Заавал: текстгүй товчны нэр («Хадгалах», «Хаах»). Тэмдэгтэй бол тоог энд оруулна («Мэдэгдэл, 2 уншаагүй»). */
  label: string;
  /** Хадгалсан мэт асаалттай төлөв: `aria-pressed`, дүрс дүүрнэ. */
  pressed?: boolean;
  /** Дүрс дээрх тооны тэмдэг (`hr-badge--on-icon`, `aria-hidden`). */
  badge?: Pick<BadgeProps, "count" | "tone">;
}

/** 44×44 дүрстэй товч (`hr-iconbtn`). */
export function IconButton({ icon, label, pressed, badge, type = "button", ...rest }: IconButtonProps) {
  return (
    <button {...rest} type={type} className="hr-iconbtn" aria-label={label} aria-pressed={pressed}>
      <Icon icon={icon} size={20} />
      {badge && <Badge count={badge.count} tone={badge.tone} onIcon />}
    </button>
  );
}
