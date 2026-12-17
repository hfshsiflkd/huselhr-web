import { LoaderCircle } from "lucide-react";

/**
 * `hr-spinner`: 16px, `prefers-reduced-motion` үед эргэхгүй (bundle.css).
 * Үргэлж тексттэй хамт хэрэглэнэ («Илгээж байна…»), тиймээс `aria-hidden`.
 */
export function Spinner() {
  return (
    <LoaderCircle className="hr-spinner" size={16} strokeWidth={2} aria-hidden="true" focusable="false" />
  );
}
