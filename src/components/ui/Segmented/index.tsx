"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export interface SegmentedOption<T extends string = string> {
  value: T;
  label: ReactNode;
  disabled?: boolean;
}

/** Бүлгийн нэр заавал: `label` (`aria-label`) эсвэл харагдах гарчгийн `aria-labelledby`. */
type SegmentedNameProps =
  | { label: string; "aria-labelledby"?: never }
  | { label?: never; "aria-labelledby": string };

export type SegmentedProps<T extends string = string> = SegmentedNameProps & {
  /** 2–6 сонголт. Олон бол Select. */
  options: ReadonlyArray<SegmentedOption<T>>;
  /** Controlled сонголт. */
  value?: T;
  /** Uncontrolled анхны сонголт. */
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  /** Маягтаар илгээх бол нуусан `input`-ийн нэр. */
  name?: string;
  disabled?: boolean;
  /**
   * `manual`: сум товч зөвхөн фокус шилжүүлж, Space/Enter/товшилтоор сонгоно. Сонголт бүр шууд илгээгддэг
   * (жишээ нь өргөдлийн шат, горилогчид мэдэгдэл очно) үед завсрын сонголт илгээхгүйн тулд.
   */
  activation?: "auto" | "manual";
};

/**
 * Нэг сонголттой шүүлтүүр, горим (`hr-seg`, `role="radiogroup"`). Хэсэг бүр `role="radio"` `aria-checked`.
 * Roving tabindex: сонгогдсон хэсэг (эсвэл эхний идэвхтэй) `tabindex=0`. ←→ ↑↓ Home End шилжиж сонгоно.
 */
export function Segmented<T extends string = string>(props: SegmentedProps<T>) {
  const { options, value, defaultValue, onValueChange, name, disabled = false, activation = "auto" } = props;
  const [uncontrolled, setUncontrolled] = useState<T | undefined>(defaultValue);
  const isControlled = value !== undefined;
  const selected = isControlled ? value : uncontrolled;
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const enabled = options.flatMap((option, index) => (disabled || option.disabled ? [] : [index]));
  const selectedIndex = options.findIndex((option) => option.value === selected);
  const tabbableIndex = enabled.includes(selectedIndex) ? selectedIndex : (enabled[0] ?? -1);

  function select(index: number) {
    const option = options[index];
    if (!option || option.value === selected) return;
    if (!isControlled) setUncontrolled(option.value);
    onValueChange?.(option.value);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const position = enabled.indexOf(index);
    if (position === -1) return;
    const count = enabled.length;
    let next: number;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        next = (position + 1) % count;
        break;
      case "ArrowLeft":
      case "ArrowUp":
        next = (position - 1 + count) % count;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = count - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    const nextIndex = enabled[next];
    itemRefs.current[nextIndex]?.focus();
    if (activation === "auto") select(nextIndex);
  }

  return (
    <div
      className="hr-seg"
      role="radiogroup"
      aria-label={props.label}
      aria-labelledby={props["aria-labelledby"]}
      aria-disabled={disabled || undefined}
    >
      {options.map((option, index) => (
        <button
          key={option.value}
          ref={(element) => {
            itemRefs.current[index] = element;
          }}
          type="button"
          className="hr-seg__item"
          role="radio"
          aria-checked={option.value === selected}
          tabIndex={index === tabbableIndex ? 0 : -1}
          disabled={disabled || option.disabled}
          onClick={() => select(index)}
          onKeyDown={(event) => handleKeyDown(event, index)}
        >
          {option.label}
        </button>
      ))}
      {name && <input type="hidden" name={name} value={selected ?? ""} />}
    </div>
  );
}
