"use client";

import { useRef, useState, type ReactElement, type ReactNode, type RefObject } from "react";
import * as RadixDialog from "@radix-ui/react-dialog";
import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export interface ConfirmDialogProps {
  /** Асуулт: «Саналаас татгалзах уу?» (`hr-dialog__title`, h2). */
  title: ReactNode;
  /** Юу болох, буцаах боломжтой эсэх (`aria-describedby`). */
  description: ReactNode;
  /** Үйлдлийг нэрлэсэн товч: «Татгалзах», «Хаах». «Тийм / Үгүй» бүү бич. */
  confirmLabel: string;
  /** Ачаалж буй үеийн текст («Хааж байна…»). Өгөхгүй бол Button-ийн «Илгээж байна…». */
  confirmingLabel?: string;
  cancelLabel?: string;
  /** `danger`: устгах, хаах, татгалзах (анхдагч). `pri`: бусад. */
  tone?: "danger" | "pri";
  /**
   * Баталгаажуулах товч дарахад. Дараа нь цонх хаагдана. `false` буцаавал (эсвэл Promise нь `false`-оор
   * биелбэл) нээлттэй үлдэнэ, жишээ нь `error`-ийг харуулахын тулд. Promise дуустал товч `aria-busy`.
   */
  onConfirm: () => void | boolean | Promise<unknown>;
  /** Гаднаас удирдах ачааллын төлөв (жишээ нь `useTransition`-ийн `isPending`). */
  confirming?: boolean;
  /** Биеийн доорх алдаа (`hr-error-text`, `role="alert"`). */
  error?: ReactNode;
  /** Нээх товч (Radix Trigger, `asChild`). Хаагдахад фокус энд буцна. */
  trigger?: ReactElement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * `trigger`-гүй нээх үед (жишээ нь Menu-ийн мөрөөс) хаагдсаны дараа фокус авах элемент,
   * ихэвчлэн Menu-ийн нээх товч.
   */
  returnFocusRef?: RefObject<HTMLElement | null>;
  /** Тайлбарын дараах нэмэлт агуулга: шалтгааны `hr-fieldset` гэх мэт. */
  children?: ReactNode;
}

function isThenable(value: unknown): value is PromiseLike<unknown> {
  return typeof (value as PromiseLike<unknown> | null)?.then === "function";
}

/**
 * Буцаах боломжгүй эсвэл бусдад нөлөөлөх үйлдлийн өмнө асуух цонх (design-system/components/ConfirmDialog).
 * `role="alertdialog"`, толгойгүй: гарчиг ба тайлбар `hr-dialog__body` дотор (preview.html).
 * Нээхэд фокус «Болих» дээр. Esc ба «Болих» цуцална, фокус нээсэн товч руу буцна.
 * Бүрхүүл дээр дарахад хаагдахгүй: хэрэглэгч сонголтоо товчоор хийнэ.
 *
 *   <ConfirmDialog
 *     trigger={<Button variant="danger">Татгалзах</Button>}
 *     title="Саналаас татгалзах уу?"
 *     description="[БАЙГУУЛЛАГЫН НЭР]-ийн ярилцлагын санал хаагдана. Энэ үйлдлийг буцаах боломжгүй."
 *     confirmLabel="Татгалзах"
 *     onConfirm={decline}
 *   />
 */
export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  confirmingLabel,
  cancelLabel = "Болих",
  tone = "danger",
  onConfirm,
  confirming = false,
  error,
  trigger,
  open,
  defaultOpen = false,
  onOpenChange,
  returnFocusRef,
  children,
}: ConfirmDialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const [pending, setPending] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : uncontrolledOpen;

  function setOpen(next: boolean) {
    if (!isControlled) setUncontrolledOpen(next);
    onOpenChange?.(next);
  }

  async function handleConfirm() {
    const result = onConfirm();
    let outcome: unknown = result;
    if (isThenable(result)) {
      setPending(true);
      try {
        outcome = await result;
      } finally {
        setPending(false);
      }
    }
    if (outcome !== false) setOpen(false);
  }

  return (
    <RadixDialog.Root open={isOpen} onOpenChange={setOpen}>
      {trigger && <RadixDialog.Trigger asChild>{trigger}</RadixDialog.Trigger>}
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="hr-overlay">
          <RadixDialog.Content
            role="alertdialog"
            aria-modal="true"
            className="hr-dialog"
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              cancelRef.current?.focus();
            }}
            onCloseAutoFocus={(event) => {
              const target = returnFocusRef?.current;
              if (target) {
                event.preventDefault();
                target.focus();
              }
            }}
            onPointerDownOutside={(event) => event.preventDefault()}
          >
            <div className="hr-dialog__body">
              <RadixDialog.Title className="hr-dialog__title">{title}</RadixDialog.Title>
              <RadixDialog.Description className="hr-x-confirm-desc">{description}</RadixDialog.Description>
              {children}
              {error && (
                <span className="hr-error-text" role="alert">
                  <Icon icon={CircleAlert} size={14} />
                  {error}
                </span>
              )}
            </div>
            <div className="hr-dialog__foot">
              <RadixDialog.Close asChild>
                <Button ref={cancelRef} variant="sec">
                  {cancelLabel}
                </Button>
              </RadixDialog.Close>
              <Button
                variant={tone}
                loading={confirming || pending}
                loadingText={confirmingLabel}
                onClick={handleConfirm}
              >
                {confirmLabel}
              </Button>
            </div>
          </RadixDialog.Content>
        </RadixDialog.Overlay>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
