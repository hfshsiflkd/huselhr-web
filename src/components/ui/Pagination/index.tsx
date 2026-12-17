import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Icon } from "@/components/ui/Icon";

/** Хуудас бүр 8 зар (бүх дэлгэцэнд ижил, Pagination README). */
export const PAGE_SIZE = 8;

export type PagerItem = number | "gap-start" | "gap-end";

/**
 * 7 ба түүнээс цөөн хуудас бол бүгд; олон бол эхний, сүүлийн хуудас, одоогийн ±1, завсарт «…».
 * 1 … 4 5 6 … 12 (README). Эхэнд, төгсгөлд ойр бол 7 байрлалаа хадгална: 1 2 3 4 5 … 12.
 */
export function pagerItems(page: number, totalPages: number): PagerItem[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, "gap-end", totalPages];
  if (page >= totalPages - 3) {
    return [1, "gap-start", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }
  return [1, "gap-start", page - 1, page, page + 1, "gap-end", totalPages];
}

export interface PaginationProps {
  /** Одоогийн хуудас (1-ээс). */
  page: number;
  /** Нийт зүйлийн тоо (18 зар). */
  total: number;
  pageSize?: number;
  /** Тоолуурын нэр үг: «1–8 / 18 зар». */
  noun?: string;
  /** `nav`-ийн нэр. */
  label?: string;
  /**
   * Хуудасны холбоос (`?page=2`): хайлтын системд ээлтэй, Server Component-оос шууд ашиглана.
   * Өгөөгүй бол товч (`onPageChange`).
   */
  href?: (page: number) => string;
  onPageChange?: (page: number) => void;
  /** Утсанд (≤767px) харагдах `<LoadMore />` (README: `nav` дотор, CSS өөрөө солино). */
  children?: ReactNode;
}

/**
 * Дугаартай хуудаслалт (`hr-pagination`): тоолуур, `hr-pager` (44px товч). Утсанд CSS `hr-pager`-ийг нууж
 * children дахь `hr-loadmore`-ийг харуулна. Шинэ хуудас ачаалахад фокусыг жагсаалтын гарчиг руу шилжүүлэх нь
 * хуудасны үүрэг.
 */
export function Pagination({
  page,
  total,
  pageSize = PAGE_SIZE,
  noun = "зар",
  label = "Хуудаслалт",
  href,
  onPageChange,
  children,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  const from = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const to = Math.min(current * pageSize, total);

  /** Холбоос (`href`) эсвэл товч. Идэвхгүй өмнөх/дараагийнх үргэлж `disabled` товч (bundle.css-ийн `:disabled`). */
  function pageControl(
    target: number,
    content: ReactNode,
    { ariaLabel, disabled = false }: { ariaLabel?: string; disabled?: boolean } = {},
  ) {
    const ariaCurrent = ariaLabel == null && target === current ? "page" : undefined;
    if (href && !disabled) {
      return (
        <Link
          href={href(target)}
          className="hr-pager__btn hr-x-pager-link"
          aria-label={ariaLabel}
          aria-current={ariaCurrent}
        >
          {content}
        </Link>
      );
    }
    return (
      <button
        type="button"
        className="hr-pager__btn"
        aria-label={ariaLabel}
        aria-current={ariaCurrent}
        disabled={disabled}
        onClick={disabled ? undefined : () => onPageChange?.(target)}
      >
        {content}
      </button>
    );
  }

  return (
    <nav className="hr-pagination" aria-label={label}>
      <span className="hr-pagination__range">
        {from}–{to} / {total} {noun}
      </span>
      {totalPages > 1 && (
        <div className="hr-pager">
          {pageControl(current - 1, <Icon icon={ChevronLeft} />, {
            ariaLabel: "Өмнөх хуудас",
            disabled: current === 1,
          })}
          {pagerItems(current, totalPages).map((item) =>
            typeof item === "number" ? (
              <Fragment key={item}>{pageControl(item, item)}</Fragment>
            ) : (
              <span key={item} className="hr-x-pager-gap" aria-hidden="true">
                …
              </span>
            ),
          )}
          {pageControl(current + 1, <Icon icon={ChevronRight} />, {
            ariaLabel: "Дараагийн хуудас",
            disabled: current === totalPages,
          })}
        </div>
      )}
      {children}
    </nav>
  );
}
