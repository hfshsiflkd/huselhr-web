import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { CircleAlert, RefreshCw } from "lucide-react";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";

export interface ErrorStateProps {
  /** Юу болсон («Зар ачаалж чадсангүй», «Систем түр саатлаа»). Техникийн код, англи үг бүү харуул. */
  title: ReactNode;
  /** Юу хийх («Интернэт холболтоо шалгаад дахин оролдоно уу.»). */
  text?: ReactNode;
  icon?: LucideIcon;
  /** Гарчгийн түвшин (preview: h3). 500 хуудсанд хуудасны гарчиг бол 1. */
  headingLevel?: 1 | 2 | 3;
  /**
   * section: жагсаалт, хэсэг (`sec` «Дахин оролдох»). page: хуудас бүхэлдээ, 500 (`pri` «Дахин оролдох»
   * + children-д «Нүүр хуудас»).
   */
  level?: "section" | "page";
  /** Өгвөл «Дахин оролдох» (refresh-cw) товч гарна. Next.js `error.tsx`-ийн `reset`. */
  onRetry?: () => void;
  /** `role="alert"`: зөвхөн хэрэглэгчийн үйлдлийн дараах алдаанд (ErrorState README). */
  alert?: boolean;
  /** «Дахин оролдох»-ийн дараах нэмэлт үйлдэл, жишээ нь `<ButtonLink href="/" variant="sec">Нүүр хуудас</ButtonLink>`. */
  children?: ReactNode;
}

/**
 * Өгөгдөл ачаалж чадаагүй, систем саатсан үеийн төлөв (`hr-empty hr-empty--error`).
 * Маягт илгээгдээгүй бол `Notice tone="bad"`, сүлжээ тасарсан бол `Banner`, богино үйлдэлд Toast `error`.
 */
export function ErrorState({
  title,
  text,
  icon = CircleAlert,
  headingLevel = 3,
  level = "section",
  onRetry,
  alert,
  children,
}: ErrorStateProps) {
  const Heading = `h${headingLevel}` as const;
  const hasActions = onRetry != null || children != null;
  return (
    <div className="hr-empty hr-empty--error" role={alert ? "alert" : undefined}>
      <span className="hr-empty__icon">
        <Icon icon={icon} size={20} />
      </span>
      <Heading className="hr-empty__title">{title}</Heading>
      {text != null && <p className="hr-empty__text">{text}</p>}
      {hasActions && (
        <div className="hr-empty__actions">
          {onRetry && (
            <Button variant={level === "page" ? "pri" : "sec"} icon={RefreshCw} onClick={onRetry}>
              Дахин оролдох
            </Button>
          )}
          {children}
        </div>
      )}
    </div>
  );
}
