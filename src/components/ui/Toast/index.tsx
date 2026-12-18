"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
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

interface ToastRegionState {
  aboveBar: boolean;
  setAboveBarCount: (update: (count: number) => number) => void;
  setViewport: (element: HTMLDivElement | null) => void;
}

const ToastApiContext = createContext<ToastApi | null>(null);
const ToastRegionContext = createContext<ToastRegionState | null>(null);

export interface ToastProviderProps {
  children: ReactNode;
  /** Анхдагч хугацаа, ms (≥ 10 000). */
  duration?: number;
}

export function ToastProvider({ children, duration = TOAST_MIN_DURATION }: ToastProviderProps) {
  const [active, setActive] = useState<ActiveToast | null>(null);
  const [aboveBarCount, setAboveBarCount] = useState(0);
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);
  const activeRef = useRef<ActiveToast | null>(null);
  const actionTakenRef = useRef(false);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const nextId = useRef(0);
  const defaultDuration = Math.max(TOAST_MIN_DURATION, duration);

  const finish = useCallback(() => {
    const closing = activeRef.current;
    activeRef.current = null;
    setActive(null);
    if (closing && !actionTakenRef.current) closing.onClose?.();
    actionTakenRef.current = false;
  }, []);

  const show = useCallback(
    (options: ToastOptions) => {
      finish();
      const focused = document.activeElement;
      returnFocusRef.current = focused instanceof HTMLElement && focused !== document.body ? focused : null;
      nextId.current += 1;
      const next = { ...options, id: nextId.current };
      activeRef.current = next;
      setActive(next);
    },
    [finish],
  );

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (open) return;
      // Radix фокусыг toast-оос бүс рүү шилжүүлсэн бол toast нээсэн элемент рүү буцаана.
      const focused = document.activeElement;
      const target = returnFocusRef.current;
      finish();
      if (target?.isConnected && (focused === viewport || focused === document.body)) {
        target.focus();
      }
    },
    [finish, viewport],
  );

  const api = useMemo<ToastApi>(() => ({ show, dismiss: () => handleOpenChange(false) }), [show, handleOpenChange]);
  const region = useMemo<ToastRegionState>(
    () => ({ aboveBar: aboveBarCount > 0, setAboveBarCount, setViewport }),
    [aboveBarCount],
  );

  const activeTone = active?.tone ?? "success";

  return (
    <RadixToast.Provider label="Мэдэгдэл" duration={defaultDuration}>
      <ToastApiContext.Provider value={api}>
        <ToastRegionContext.Provider value={region}>
          {children}
          {active && (
            <RadixToast.Root
              key={active.id}
              asChild
              duration={Math.max(TOAST_MIN_DURATION, active.duration ?? defaultDuration)}
              type={activeTone === "error" ? "foreground" : "background"}
              onOpenChange={handleOpenChange}
            >
              {/* Зарлалыг Radix нэг удаа хийнэ (error: assertive, success: polite), тиймээс энд aria-live="off". */}
              <div className={toastClass(activeTone)} role={toastRole(activeTone)} aria-live="off">
                <ToastContent
                  live
                  text={active.text}
                  tone={activeTone}
                  action={active.action}
                  closeLabel={active.closeLabel}
                  onAction={() => {
                    actionTakenRef.current = true;
                    active.action?.onClick();
                  }}
                />
              </div>
            </RadixToast.Root>
          )}
        </ToastRegionContext.Provider>
      </ToastApiContext.Provider>
    </RadixToast.Provider>
  );
}

export function useToast(): ToastApi {
  const api = useContext(ToastApiContext);
  if (!api) throw new Error("useToast-ийг <ToastProvider> дотор ашиглана.");
  return api;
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

/** Toast-ийн байрлал (`hr-toast-region`): desktop доод төвд, утсанд доод цэсний дээр. ToastProvider дотор нэг удаа. */
export function ToastRegion({ aboveBar = false, stacked = false }: ToastRegionProps) {
  const region = useContext(ToastRegionContext);
  if (!region) throw new Error("ToastRegion-ийг <ToastProvider> дотор ашиглана.");
  const { aboveBar: aboveBarPage, setViewport } = region;
  return (
    <RadixToast.Viewport asChild label="Мэдэгдэл ({hotkey})">
      <div
        ref={setViewport}
        className={cx(
          "hr-toast-region",
          (aboveBar || aboveBarPage) && "hr-toast-region--above-bar",
          stacked && "hr-x-toast-region--stacked",
        )}
      />
    </RadixToast.Viewport>
  );
}

/** Наалттай «Анкет илгээх» мөртэй хуудсанд тавина: mount байх хугацаанд toast мөрийн дээр гарна. */
export function ToastAboveBar() {
  const region = useContext(ToastRegionContext);
  const setCount = region?.setAboveBarCount;
  useEffect(() => {
    if (!setCount) return;
    setCount((count) => count + 1);
    return () => setCount((count) => count - 1);
  }, [setCount]);
  return null;
}
