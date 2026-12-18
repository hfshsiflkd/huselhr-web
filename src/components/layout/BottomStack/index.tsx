"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import styles from "./BottomStack.module.css";

/** Toast-ийн байрлалд ашиглах өндөр (ds-extensions.css `.hr-x-toast-region--stacked`). */
export const BOTTOM_STACK_VAR = "--x-bottomstack-h";

/**
 * Утасны доод давхаргууд нэг баганад (Pub-Job-Cookie-M): доороос дээш доод цэс → наалттай мөр → күүки.
 * Toast нь энэ стекийн өндрөөр (CSS хувьсагч) дээр нь гарна: аль нь ч нөгөөгөө далдлахгүй.
 *
 * Наалттай «Анкет илгээх» мөр (`hr-sticky-apply`) хуудасны DOM-д үлдэж (SSR), утсанд `fixed` болно. Стек түүний
 * өндөртэй тэнцүү зайг доод цэсний дээр нөөцөлнө (`body:has(.hr-sticky-apply)`).
 */
export interface BottomStackProps {
  /** Күүкины мэдэгдэл (хамгийн дээд давхарга). */
  banner?: ReactNode;
  /** Утасны доод цэс (хамгийн доод давхарга). */
  bar?: ReactNode;
}

export function BottomStack({ banner, bar }: BottomStackProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const root = document.documentElement;
    const update = () => root.style.setProperty(BOTTOM_STACK_VAR, `${element.offsetHeight}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty(BOTTOM_STACK_VAR);
    };
  }, []);

  return (
    <div ref={ref} className={styles.stack}>
      {banner}
      {/* Наалттай мөрийн байр (CSS-ээр, зөвхөн тийм мөртэй хуудсанд). */}
      <span className={styles.stickySlot} aria-hidden="true" />
      {bar}
    </div>
  );
}
