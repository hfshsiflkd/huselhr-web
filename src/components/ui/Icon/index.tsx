import type { LucideIcon } from "lucide-react";

/**
 * 16 (`icon-sm`) ба 20 (`icon-md`) нь үндсэн хэмжээ. Prompt-ийн 16/18/20/24 дээр нэмсэн нь:
 * 12 нь `hr-tag` доторх дүрс (Tag preview), 14 нь `hr-error-text`, `hr-chip__remove` доторх дүрс.
 */
export type IconSize = 12 | 14 | 16 | 18 | 20 | 24;

export interface IconProps {
  /** lucide-react-ийн дүрс, жишээ нь `Search`. Нэрээр нь импортлоно. */
  icon: LucideIcon;
  size?: IconSize;
  /**
   * Дүрс дангаараа утга илэрхийлэх үед л өгнө (`role="img"` + `aria-label`).
   * Анхдагч байдлаар дүрс текстийн дэргэд байдаг тул `aria-hidden="true"`.
   */
  label?: string;
}

export function Icon({ icon: Glyph, size = 16, label }: IconProps) {
  if (label) {
    return <Glyph size={size} strokeWidth={2} role="img" aria-label={label} focusable="false" />;
  }
  return <Glyph size={size} strokeWidth={2} aria-hidden="true" focusable="false" />;
}
