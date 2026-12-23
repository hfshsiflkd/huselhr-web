"use client";

import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";
import * as RadixDialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cx } from "@/lib/cx";
import { IconButton } from "@/components/ui/IconButton";

/**
 * Цонх (design-system/components/Dialog): desktop дээр голд, утсанд (≤767px) доороос гарна (bundle.css).
 * Radix: фокус барих, Esc, бүрхүүл дээр дарж хаах, фокусыг нээсэн элемент рүү буцаах.
 *
 *   <Dialog.Root>
 *     <Dialog.Trigger asChild><Button variant="cta">Анкет илгээх</Button></Dialog.Trigger>
 *     <Dialog.Content title="Анкет илгээх">
 *       <Dialog.Body>
 *         <Dialog.Description>Борлуулалтын менежер · [БАЙГУУЛЛАГЫН НЭР]</Dialog.Description>
 *         …
 *       </Dialog.Body>
 *       <Dialog.Footer>
 *         <Dialog.Close asChild><Button variant="sec">Болих</Button></Dialog.Close>
 *         <Button variant="cta">Анкет илгээх</Button>
 *       </Dialog.Footer>
 *     </Dialog.Content>
 *   </Dialog.Root>
 */

const DescriptionPresence = createContext<((present: boolean) => void) | null>(null);

function Root(props: RadixDialog.DialogProps) {
  return <RadixDialog.Root {...props} />;
}

const Trigger = RadixDialog.Trigger;
const Close = RadixDialog.Close;

export interface DialogContentProps
  extends Omit<
    ComponentPropsWithRef<typeof RadixDialog.Content>,
    "className" | "style" | "title" | "asChild" | "role" | "aria-describedby"
  > {
  /** `hr-dialog__title` (h2), цонхны нэр болно. */
  title: ReactNode;
  /** md 520px, lg 720px (`hr-dialog--lg`). */
  size?: "md" | "lg";
  /** Хаах товчны нэр. */
  closeLabel?: string | false;
  /** Буцаах боломжгүй үйлдлийг баталгаажуулах цонх: `alertdialog`. */
  role?: "dialog" | "alertdialog";
  children: ReactNode;
}

function Content({ title, size = "md", closeLabel = "Хаах", role = "dialog", children, onOpenAutoFocus, onCloseAutoFocus, ...rest }: DialogContentProps) {
  // `Dialog.Trigger`-гүй (state-ээр нээсэн) цонх ч нээсэн элемент рүүгээ фокусоо буцаана: Radix зөвхөн Trigger-ийг мэддэг.
  const origin = useRef<Element | null>(null);
  const [hasDescription, setHasDescription] = useState(false);
  // Description байхгүй бол aria-describedby-г хасна (Radix-ийн анхааруулгаас сэргийлнэ).
  const describedBy = hasDescription ? {} : { "aria-describedby": undefined };

  return (
    <RadixDialog.Portal>
      <RadixDialog.Overlay className="hr-overlay">
        <RadixDialog.Content
          {...rest}
          {...describedBy}
          onOpenAutoFocus={(event) => {
            origin.current = document.activeElement;
            onOpenAutoFocus?.(event);
          }}
          onCloseAutoFocus={(event) => {
            onCloseAutoFocus?.(event);
            const element = origin.current;
            if (event.defaultPrevented || !(element instanceof HTMLElement) || !element.isConnected || element === document.body) return;
            event.preventDefault();
            element.focus();
          }}
          role={role}
          aria-modal="true"
          className={cx("hr-dialog", size === "lg" && "hr-dialog--lg")}
        >
          <div className="hr-dialog__head">
            <RadixDialog.Title className="hr-dialog__title">{title}</RadixDialog.Title>
            {closeLabel !== false && <RadixDialog.Close asChild>
              <IconButton icon={X} label={closeLabel} />
            </RadixDialog.Close>}
          </div>
          <DescriptionPresence.Provider value={setHasDescription}>{children}</DescriptionPresence.Provider>
        </RadixDialog.Content>
      </RadixDialog.Overlay>
    </RadixDialog.Portal>
  );
}

function Body({ children }: { children: ReactNode }) {
  return <div className="hr-dialog__body">{children}</div>;
}

/** Товчнууд: «Болих» (`sec`) зүүн талд, эцсийн үйлдэл баруун талд. */
function Footer({ children }: { children: ReactNode }) {
  return <div className="hr-dialog__foot">{children}</div>;
}

/** Цонхны тайлбар (`aria-describedby`). Body-ийн эхэнд байрлуулна. */
function Description({ children }: { children: ReactNode }) {
  const setPresent = useContext(DescriptionPresence);
  useLayoutEffect(() => {
    setPresent?.(true);
    return () => setPresent?.(false);
  }, [setPresent]);
  return <RadixDialog.Description className="hr-x-dialog-desc">{children}</RadixDialog.Description>;
}

export { Root, Trigger, Content, Body, Footer, Close, Description };
