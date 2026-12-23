"use client";

import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import * as RadixToast from "@radix-ui/react-toast";
import { Check, CircleAlert, X } from "lucide-react";
import { cx } from "@/lib/cx";
import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";

/**
 * Toast (design-system/components/Toast): үйлдлийн үр дүнг богино хугацаанд мэдэгдэх хар мөр.
 * Radix Toast: F8-аар бүс рүү очих, Esc, hover/фокус дээр тоолуур зогсох, дэлгэц уншигчид нэг удаа зарлах.
 *
 *   // layout
 *   <ToastProvider>
 *     {children}
 *     <ToastRegion />
 *   </ToastProvider>
 *
 *   // client компонент
 *   const toast = useToast();
 *   toast.show({ text: "Зарыг хадгаласнаас хаслаа", action: { label: "Буцаах", onClick: undo }, onClose: commit });
 *
 *   // наалттай «Анкет илгээх» мөртэй хуудас
 *   <ToastAboveBar />
 */

/** WCAG 2.2.1: хамгийн багадаа 10 секунд (accessibility.md, Toast README). */
export const TOAST_MIN_DURATION = 10_000;

/** success: `role="status"`, check дүрс. error: `role="alert"`, `hr-toast--error`, circle-alert дүрс. */
export type ToastTone = "success" | "error";

export interface ToastAction {
  /** «Буцаах», «Дахин оролдох». */
  label: string;
  onClick: () => void;
  /**
   * Дэлгэц уншигчийн зарлалд товчны оронд хэлэх текст (Radix `altText`). Анхдагч нь `label`.
   */
  altText?: string;
}

interface ToastContentProps {
  /** 1 өгүүлбэр, үр дүнг хэлнэ: «Анкет илгээгдлээ». */
  text: string;
  tone?: ToastTone;
  action?: ToastAction;
  /** Хаах товчны нэр. */
  closeLabel?: string;
}

function toastClass(tone: ToastTone) {
  return cx("hr-toast", tone === "error" && "hr-toast--error");
}

function toastRole(tone: ToastTone) {
  return tone === "error" ? "alert" : "status";
}


/** Дүрс, текст, үйлдэл, хаах товч. `live` бол товчнууд Radix Action/Close (дарахад toast хаагдана). */
function ToastContent({
  text,
  tone = "success",
  action,
  closeLabel = "Хаах",
  live,
  onAction,
  onClose,
}: ToastContentProps & { live: boolean; onAction?: () => void; onClose?: () => void }) {
  const actionButton = action && (
    <button type="button" className="hr-toast__action" onClick={onAction}>
      {action.label}
    </button>
  );
  // preview: хаах дүрс 18px.
  const closeButton = <IconButton icon={X} iconSize={18} label={closeLabel} onClick={onClose} />;
  return (
    <>
      <Icon icon={tone === "error" ? CircleAlert : Check} />
      <span className="hr-toast__text">{text}</span>
      {actionButton &&
        (live ? (
          <RadixToast.Action asChild altText={action.altText ?? action.label}>
            {actionButton}
          </RadixToast.Action>
        ) : (
          actionButton
        ))}
      {live ? <RadixToast.Close asChild>{closeButton}</RadixToast.Close> : closeButton}
    </>
  );
}

export interface ToastProps extends ToastContentProps {
  onClose?: () => void;
}

/**
 * Байрлалгүй, тоолуургүй toast (`hr-toast`): /dev/ui ба баримтжуулалтад. Апп-д `useToast().show()` ашигла.
 */
export function Toast({ text, tone = "success", action, closeLabel, onClose }: ToastProps) {
  return (
    <div className={toastClass(tone)} role={toastRole(tone)}>
      <ToastContent
        live={false}
        text={text}
        tone={tone}
        action={action}
        closeLabel={closeLabel}
        onAction={action?.onClick}
        onClose={onClose}
      />
    </div>
  );
}

export interface ToastOptions extends ToastContentProps {
  /** ms. 10 000-аас бага утгыг 10 000 болгоно. */
  duration?: number;
  /**
   * Үйлдэл хийлгүй хаагдсан (хугацаа дуусах, «Хаах», Esc, шинэ toast сольсон): «Буцаах»-тай бол үйлдлийг
   * эцэслэх газар.
   */
  onClose?: () => void;
}

export interface ToastApi {
  /** Нэг зэрэг 1 toast: шинэ нь хуучныг солино. */
  show: (options: ToastOptions) => void;
  dismiss: () => void;
}

interface ActiveToast extends ToastOptions {
  id: number;
}

interface ToastState {
  active: ActiveToast | null;
  /** Mount хийсэн `<ToastAboveBar />`-ын тоо. */
  aboveBars: number;
}

interface ToastStore extends ToastApi {
  get: () => ToastState;
  subscribe: (listener: () => void) => () => void;
  close: () => void;
  act: () => void;
  addAboveBar: () => () => void;
  setViewport: (element: HTMLElement | null) => void;
}

const EMPTY: ToastState = { active: null, aboveBars: 0 };
const empty = () => EMPTY;

function createToastStore(): ToastStore {
  let state = EMPTY;
  let nextId = 0;
  let acted = false;
  let viewport: HTMLElement | null = null;
  let returnFocus: HTMLElement | null = null;
  const listeners = new Set<() => void>();
  const update = (patch: Partial<ToastState>) => {
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener());
  };
  const finish = () => {
    const closing = state.active;
    if (!closing) return;
    const silent = acted;
    acted = false;
    update({ active: null });
    if (!silent) closing.onClose?.();
  };
  const close = () => {
    // Radix фокусыг toast-оос бүс рүү шилжүүлсэн бол toast нээсэн элемент рүү буцаана.
    const focused = document.activeElement;
    const target = returnFocus;
    finish();
    if (target?.isConnected && (focused === viewport || focused === document.body)) target.focus();
  };
  return {
    get: () => state,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    show: (options) => {
      finish();
      const focused = document.activeElement;
      returnFocus = focused instanceof HTMLElement && focused !== document.body ? focused : null;
      nextId += 1;
      update({ active: { ...options, id: nextId } });
    },
    dismiss: close,
    close,
    // Үйлдлийн дараа Radix өөрөө хаана (`close`): `onClose` дуудахгүй.
    act: () => {
      acted = true;
      state.active?.action?.onClick();
    },
    addAboveBar: () => {
      update({ aboveBars: state.aboveBars + 1 });
      return () => update({ aboveBars: state.aboveBars - 1 });
    },
    setViewport: (element) => {
      viewport = element;
    },
  };
}

/** Утга нь тогтмол: context өөрчлөгдвөл hydrate хийгээгүй Suspense хэсгүүд дахин зурагдана (D-018). */
const ToastContext = createContext<ToastStore | null>(null);
const ToastDurationContext = createContext(TOAST_MIN_DURATION);

export interface ToastProviderProps {
  children: ReactNode;
  /** Анхдагч хугацаа, ms (≥ 10 000). */
  duration?: number;
}

export function ToastProvider({ children, duration = TOAST_MIN_DURATION }: ToastProviderProps) {
  const [store] = useState(createToastStore);
  return (
    <ToastContext value={store}>
      <ToastDurationContext value={Math.max(TOAST_MIN_DURATION, duration)}>{children}</ToastDurationContext>
    </ToastContext>
  );
}

export function useToast(): ToastApi {
  const store = useContext(ToastContext);
  if (!store) throw new Error("useToast-ийг <ToastProvider> дотор ашиглана.");
  return store;
}

export interface ToastRegionProps {
  /**
   * Утсанд наалттай «Анкет илгээх» мөрийн дээр (`hr-toast-region--above-bar`): мөрийг хэзээ ч бүү далд.
   * Хуудаснаас `<ToastAboveBar />`-аар асааж болно.
   */
  aboveBar?: boolean;
  /**
   * Апп-ын доод стекийн (күүки, наалттай мөр, доод цэс) дээр: өндрийг BottomStack хэмжиж `--x-bottomstack-h`-д
   * бичнэ (`hr-x-toast-region--stacked`). Хүрээ (shell)-тэй хуудсанд асаана.
   */
  stacked?: boolean;
}

/** Toast ба түүний байрлал (`hr-toast-region`): desktop доод төвд, утсанд доод цэсний дээр. ToastProvider дотор нэг удаа. */
export function ToastRegion({ aboveBar = false, stacked = false }: ToastRegionProps) {
  const store = useContext(ToastContext);
  const duration = useContext(ToastDurationContext);
  if (!store) throw new Error("ToastRegion-ийг <ToastProvider> дотор ашиглана.");
  const { active, aboveBars } = useSyncExternalStore(store.subscribe, store.get, empty);
  const tone = active?.tone ?? "success";
  return (
    <RadixToast.Provider label="Мэдэгдэл" duration={duration}>
      {active && (
        <RadixToast.Root
          key={active.id}
          asChild
          duration={Math.max(TOAST_MIN_DURATION, active.duration ?? duration)}
          type={tone === "error" ? "foreground" : "background"}
          onOpenChange={(open) => {
            if (!open) store.close();
          }}
        >
          {/* Зарлалыг Radix нэг удаа хийнэ (error: assertive, success: polite), тиймээс энд aria-live="off". */}
          <div className={toastClass(tone)} role={toastRole(tone)} aria-live="off">
            <ToastContent live text={active.text} tone={tone} action={active.action} closeLabel={active.closeLabel} onAction={store.act} />
          </div>
        </RadixToast.Root>
      )}
      <RadixToast.Viewport asChild label="Мэдэгдэл ({hotkey})">
        <div
          ref={(element) => store.setViewport(element)}
          className={cx(
            "hr-toast-region",
            (aboveBar || aboveBars > 0) && "hr-toast-region--above-bar",
            stacked && "hr-x-toast-region--stacked",
          )}
        />
      </RadixToast.Viewport>
    </RadixToast.Provider>
  );
}

/** Наалттай «Анкет илгээх» мөртэй хуудсанд тавина: mount байх хугацаанд toast мөрийн дээр гарна. */
export function ToastAboveBar() {
  const store = useContext(ToastContext);
  useEffect(() => store?.addAboveBar(), [store]);
  return null;
}
