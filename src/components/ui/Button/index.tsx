import Link from "next/link";
import type { ComponentPropsWithRef, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cx } from "@/lib/cx";
import { Icon } from "@/components/ui/Icon";
import { Spinner } from "@/components/ui/Spinner";

/**
 * Hook-гүй тул Server ба Client Component хоёуланд ажиллана (дүрсийг `icon` prop-оор server-ээс дамжуулж болно).
 * Хувилбарын дүрэм: design/DECISIONS.md, design-system/components/Button/README.md.
 * `cta` зөвхөн «Анкет илгээх», «Зар оруулах» (нэг давхаргад нэгээс илүүгүй).
 * `light`, `gold` зөвхөн хар хөх дэвсгэр дээр (`hr-on-dark` эх элемент).
 */
export type ButtonVariant = "pri" | "sec" | "cta" | "ghost" | "danger" | "light" | "gold";
/** sm 36px (товших талбай 44), md 44px, lg 52px. */
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonLookProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Бүтэн өргөн (`hr-btn--block`). */
  block?: boolean;
  /** Текстийн өмнөх дүрс (16px, `aria-hidden`). */
  icon?: LucideIcon;
  children: ReactNode;
}

function buttonClass({ variant = "pri", size = "md", block }: Pick<ButtonLookProps, "variant" | "size" | "block">) {
  return cx(
    "hr-btn",
    `hr-btn--${variant}`,
    size === "sm" && "hr-btn--sm",
    size === "lg" && "hr-btn--lg",
    block && "hr-btn--block",
  );
}

export interface ButtonProps
  extends ButtonLookProps,
    Omit<ComponentPropsWithRef<"button">, "className" | "style" | "children"> {
  /** `aria-busy`, spinner ба `loadingText`. Өнгө хэвээр, давхар дарахыг хориглоно. */
  loading?: boolean;
  loadingText?: string;
  /** Асаах/унтраах товч («Дагах» → «Дагаж байна»): `aria-pressed`. */
  pressed?: boolean;
}

export function Button({
  variant,
  size,
  block,
  icon,
  loading = false,
  loadingText = "Илгээж байна…",
  pressed,
  type = "button",
  onClick,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      // loading: идэвхтэй хэвээр (aria-busy), гэхдээ дахин илгээхгүй: onClick-гүй, submit биш.
      type={loading ? "button" : type}
      className={buttonClass({ variant, size, block })}
      aria-busy={loading || undefined}
      aria-pressed={pressed}
      onClick={loading ? undefined : onClick}
    >
      {loading ? (
        <>
          <Spinner />
          {loadingText}
        </>
      ) : (
        <>
          {icon && <Icon icon={icon} />}
          {children}
        </>
      )}
    </button>
  );
}

export interface ButtonLinkProps
  extends ButtonLookProps,
    Omit<ComponentPropsWithRef<typeof Link>, "className" | "style" | "children"> {}

/** Хуудас руу шилжих үйлдэл (`<a class="hr-btn">`), жишээ нь толгойн «Зар оруулах». */
export function ButtonLink({ variant, size, block, icon, children, ...rest }: ButtonLinkProps) {
  return (
    <Link {...rest} className={buttonClass({ variant, size, block })}>
      {icon && <Icon icon={icon} />}
      {children}
    </Link>
  );
}

/** Дахин дарах боломжгүй «Илгээсэн» төлөв (`hr-btn--done`). Товч биш, төлөвийн шошго. */
export function ButtonDone({ icon, children }: { icon?: LucideIcon; children: ReactNode }) {
  return (
    <span className="hr-btn hr-btn--done">
      {icon && <Icon icon={icon} />}
      {children}
    </span>
  );
}
