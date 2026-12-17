"use client";

import {
  createContext,
  useContext,
  useLayoutEffect,
  useState,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";
import * as RadixDialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { IconButton } from "@/components/ui/IconButton";

/**
 * Урт агуулгатай давхарга (design-system/components/Sheet): шүүлтүүр, тусламж, утасны «Цэс».
 * Desktop-д баруун талаас 400px, утсанд (≤767px) доороос гарна (bundle.css). Radix Dialog: фокус барих,
 * Esc, бүрхүүл дээр дарж хаах, фокусыг нээсэн элемент рүү буцаах.
 *
 *   <Sheet.Root>
 *     <Sheet.Trigger asChild><Button variant="sec">Шүүлтүүр</Button></Sheet.Trigger>
 *     <Sheet.Content title="Шүүлтүүр (2)">
 *       <Sheet.Body>…</Sheet.Body>
 *       <Sheet.Footer>
 *         <Button variant="sec">Цэвэрлэх</Button>
 *         <Button>12 зар харах</Button>
 *       </Sheet.Footer>
 *     </Sheet.Content>
 *   </Sheet.Root>
 */

const DescriptionPresence = createContext<((present: boolean) => void) | null>(null);

function Root(props: RadixDialog.DialogProps) {
  return <RadixDialog.Root {...props} />;
}

const Trigger = RadixDialog.Trigger;
const Close = RadixDialog.Close;

export interface SheetContentProps
  extends Omit<
    ComponentPropsWithRef<typeof RadixDialog.Content>,
    "className" | "style" | "title" | "asChild" | "role" | "aria-describedby"
  > {
  /** `hr-dialog__title` (h2), давхаргын нэр болно. */
  title: ReactNode;
  /** Хаах товчны нэр. */
  closeLabel?: string;
  children: ReactNode;
}

function Content({ title, closeLabel = "Хаах", children, ...rest }: SheetContentProps) {
  const [hasDescription, setHasDescription] = useState(false);
  // Description байхгүй бол aria-describedby-г хасна (Radix-ийн анхааруулгаас сэргийлнэ).
  const describedBy = hasDescription ? {} : { "aria-describedby": undefined };

  return (
    <RadixDialog.Portal>
      <RadixDialog.Overlay className="hr-overlay hr-overlay--side">
        <RadixDialog.Content {...rest} {...describedBy} role="dialog" aria-modal="true" className="hr-sheet">
          <div className="hr-dialog__head">
            <RadixDialog.Title className="hr-dialog__title">{title}</RadixDialog.Title>
            <RadixDialog.Close asChild>
              <IconButton icon={X} label={closeLabel} />
            </RadixDialog.Close>
          </div>
          <DescriptionPresence.Provider value={setHasDescription}>{children}</DescriptionPresence.Provider>
        </RadixDialog.Content>
      </RadixDialog.Overlay>
    </RadixDialog.Portal>
  );
}

/** Гүйлгэгдэх бие (`hr-sheet__body`). */
function Body({ children }: { children: ReactNode }) {
  return <div className="hr-sheet__body">{children}</div>;
}

/**
 * Доод товчнууд (`hr-dialog__foot`). Шүүлтүүрийн эцсийн товч үр дүнгийн тоог хэлнэ («18 зар харах»).
 * «Болих», «Цэвэрлэх» (`sec`) зүүн талд.
 */
function Footer({ children }: { children: ReactNode }) {
  return <div className="hr-dialog__foot">{children}</div>;
}

/**
 * Тайлбар (`aria-describedby`, 13px `ink-3`, Dlg-Help artboard). Body-ийн эхэнд байрлуулна.
 * `hr-sheet__body` нь gap-гүй тул доороо 16px зай (`hr-x-sheet-desc`).
 */
function Description({ children }: { children: ReactNode }) {
  const setPresent = useContext(DescriptionPresence);
  useLayoutEffect(() => {
    setPresent?.(true);
    return () => setPresent?.(false);
  }, [setPresent]);
  return (
    <RadixDialog.Description className="hr-x-dialog-desc hr-x-sheet-desc">{children}</RadixDialog.Description>
  );
}

export { Root, Trigger, Content, Body, Footer, Close, Description };
