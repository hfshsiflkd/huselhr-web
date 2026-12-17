import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Icon } from "@/components/ui/Icon";

export interface EmptyStateProps {
  /** 48px тойрог доторх 20px дүрс (`hr-empty__icon`). */
  icon: LucideIcon;
  /** Юу байхгүйг хэлнэ («Хадгалсан зар алга»). */
  title: ReactNode;
  /** Дараа нь юу хийхийг хэлнэ (1 өгүүлбэр). */
  text?: ReactNode;
  /** Гарчгийн түвшин (preview: h3). Хуудасны бүтцэд тааруулна: хуудас бүхэлдээ (404) бол 1. */
  headingLevel?: 1 | 2 | 3 | 4;
  /** Хамгийн ихдээ 2 үйлдэл (`Button`, `ButtonLink`): `hr-empty__actions`. */
  children?: ReactNode;
}

/**
 * Харуулах зүйл байхгүй үеийн төлөв (`hr-empty`). Зай нь bundle.css-д (space-32 / space-24), тусдаа padding бүү нэм.
 * Шүүлтийн үр дүн хоосон ба огт өгөгдөлгүй хоёрыг өөр текстээр ялга. Алдаанаас болсон бол ErrorState.
 */
export function EmptyState({ icon, title, text, headingLevel = 3, children }: EmptyStateProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <div className="hr-empty">
      <span className="hr-empty__icon">
        <Icon icon={icon} size={20} />
      </span>
      <Heading className="hr-empty__title">{title}</Heading>
      {text != null && <p className="hr-empty__text">{text}</p>}
      {children != null && <div className="hr-empty__actions">{children}</div>}
    </div>
  );
}
