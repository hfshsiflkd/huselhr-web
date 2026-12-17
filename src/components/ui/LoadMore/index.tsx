import { CircleAlert, RefreshCw } from "lucide-react";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";

export interface LoadMoreProps {
  /** Одоо харагдаж буй тоо (8). */
  shown: number;
  /** Нийт тоо (18). */
  total: number;
  /** Тоолуурын нэр үг: «8 / 18 зар». */
  noun?: string;
  /** Дараагийн хэсгийг ачаалж буй: `aria-busy` + spinner + «Ачаалж байна…». */
  loading?: boolean;
  /** Ачаалж чадаагүй: «Ачаалж чадсангүй.» (`role="alert"`) + «Дахин оролдох». */
  error?: boolean;
  /** «Цааш үзэх», алдааны дараа «Дахин оролдох». */
  onLoadMore?: () => void;
}

/**
 * Утасны «Цааш үзэх (N)» (`hr-loadmore`): N нь үлдсэн тоо. CSS-ээр зөвхөн ≤767px-д харагдана, тиймээс
 * `<Pagination>`-ийн children болгон тавина (Pagination README).
 */
export function LoadMore({ shown, total, noun = "зар", loading = false, error = false, onLoadMore }: LoadMoreProps) {
  const remaining = Math.max(0, total - shown);

  if (error) {
    return (
      <div className="hr-loadmore">
        <span className="hr-error-text hr-x-loadmore-error" role="alert">
          <Icon icon={CircleAlert} size={14} />
          Ачаалж чадсангүй.
        </span>
        <Button variant="sec" block icon={RefreshCw} onClick={onLoadMore}>
          Дахин оролдох
        </Button>
      </div>
    );
  }

  return (
    <div className="hr-loadmore">
      <span className="hr-pagination__range">
        {Math.min(shown, total)} / {total} {noun}
      </span>
      {remaining > 0 && (
        <Button variant="sec" block loading={loading} loadingText="Ачаалж байна…" onClick={onLoadMore}>
          Цааш үзэх ({remaining})
        </Button>
      )}
    </div>
  );
}
