import { cx } from "@/lib/cx";

export interface BadgeProps {
  count: number;
  /** unread (`badge-unread`): үйлдэл хүлээж буй шинэ зүйл. count (`brand`): мэдээллийн тоо. */
  tone?: "unread" | "count";
  /**
   * Дүрстэй товч дээр (`hr-badge--on-icon`). Энэ үед тэмдэг `aria-hidden`:
   * тоог товчны нэрэнд оруулна («Мэдэгдэл, 2 уншаагүй»). IconButton-ийн `badge` prop үүнийг хийнэ.
   */
  onIcon?: boolean;
  /** Тоо нь эх элементийн нэрэнд орсон үед (доод цэс «Мэдэгдэл, 2 уншаагүй»): `aria-hidden`. onIcon үед автоматаар. */
  decorative?: boolean;
}

/** 99-өөс их бол «99+». */
export function formatBadgeCount(count: number): string {
  return count > 99 ? "99+" : String(count);
}

/** Тооны дугуй тэмдэг (`hr-badge`). */
export function Badge({ count, tone = "count", onIcon, decorative }: BadgeProps) {
  return (
    <span
      className={cx("hr-badge", `hr-badge--${tone}`, onIcon && "hr-badge--on-icon")}
      aria-hidden={onIcon || decorative || undefined}
    >
      {formatBadgeCount(count)}
    </span>
  );
}
