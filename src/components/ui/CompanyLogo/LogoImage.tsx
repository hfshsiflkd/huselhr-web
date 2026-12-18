"use client";

import { useEffect, useRef, useState } from "react";

export interface LogoImageProps {
  className: string;
  src: string;
  /** `alt` ба товчлолын `aria-label` («[НЭР] лого»). */
  label: string;
  /** Зураг ачаалагдахгүй үед харуулах товчлол. */
  initials: string;
  decorative: boolean;
}

/**
 * Лого зураг: ачаалагдахгүй бол (404, буруу файл) товчлол руу буцна. Hydration-аас өмнө алдаа гарсан
 * тохиолдлыг (`complete` + `naturalWidth === 0`) mount үед шалгана.
 */
export function LogoImage({ className, src, label, initials, decorative }: LogoImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setFailedSrc(src);
  }, [src]);

  if (failedSrc === src) {
    return decorative ? (
      <span className={className} aria-hidden="true">
        {initials}
      </span>
    ) : (
      <span className={className} role="img" aria-label={label}>
        {initials}
      </span>
    );
  }

  return (
    <span className={className} aria-hidden={decorative || undefined}>
      {/* Лого backend-ийн CDN-ээс ирнэ; bundle.css `.hr-logo img` нь хэмжээ, padding, object-fit-ийг өгнө. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={imgRef} src={src} alt={decorative ? "" : label} onError={() => setFailedSrc(src)} />
    </span>
  );
}
