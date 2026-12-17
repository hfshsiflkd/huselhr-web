"use client";

import { useId, type ComponentPropsWithRef, type ReactNode } from "react";
import * as RadixPopover from "@radix-ui/react-popover";


/**
 * Удирдлагатай холбоотой жижиг давхарга (design-system/components/Popover): мэдэгдлийн жагсаалт.
 * Radix Popover (`role="dialog"`, модаль биш): нээхэд фокус дотор нь орно, Esc эсвэл гадна дарахад хаагдаж
 * фокус нээсэн товч руу буцна. Tab давхаргаас гарч болно (Dialog, Sheet-ээс ялгаатай).
 *
 *   <Popover.Root>
 *     <Popover.Trigger asChild>
 *       <IconButton icon={Bell} label="Мэдэгдэл, 2 уншаагүй" badge={{ count: 2, tone: "unread" }} />
 *     </Popover.Trigger>
 *     <Popover.Content title="Мэдэгдэл" action={<Popover.Action onClick={markAll}>Бүгдийг уншсан болгох</Popover.Action>}>
 *       <NotificationItem unread date="Өнөөдөр">[БАЙГУУЛЛАГЫН НЭР] танд ярилцлагын санал илгээлээ.</NotificationItem>
 *     </Popover.Content>
 *   </Popover.Root>
 */

function Root(props: RadixPopover.PopoverProps) {
  return <RadixPopover.Root {...props} />;
}

/** `asChild`-аар IconButton-ийг ороно (`aria-haspopup="dialog"`, `aria-expanded`). */
const Trigger = RadixPopover.Trigger;
const Close = RadixPopover.Close;

type PopoverNaming =
  | {
      /** Толгойн гарчиг (`hr-popover__head`), давхаргын нэр болно. */
      title: ReactNode;
      label?: never;
    }
  | {
      title?: never;
      /** Толгойгүй давхаргын нэр (`aria-label`). */
      label: string;
    };

export type PopoverContentProps = PopoverNaming &
  Omit<
    ComponentPropsWithRef<typeof RadixPopover.Content>,
    "className" | "style" | "asChild" | "title" | "role" | "aria-label" | "aria-labelledby" | "children"
  > & {
    /** Толгойн баруун талын үйлдэл: `Popover.Action` («Бүгдийг уншсан болгох»). */
    action?: ReactNode;
    children: ReactNode;
  };

/**
 * `hr-popover`: товчны доор, баруун ирмэгээр, 4px зайтай; дэлгэцийн ирмэгээс 8px.
 * Өргөн ба z-index: `hr-x-popover` (ds-extensions.css), утсанд дэлгэцийн өргөнөөр.
 */
function Content({
  title,
  label,
  action,
  align = "end",
  sideOffset = 4,
  collisionPadding = 8,
  children,
  ...rest
}: PopoverContentProps) {
  const titleId = useId();
  const hasHead = title != null;
  const naming = hasHead ? { "aria-labelledby": titleId } : { "aria-label": label };

  return (
    <RadixPopover.Portal>
      <RadixPopover.Content
        {...rest}
        {...naming}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className="hr-popover hr-x-popover"
      >
        {hasHead && (
          <div className="hr-popover__head">
            <span id={titleId} className="subhead">
              {title}
            </span>
            {action}
          </div>
        )}
        {children}
      </RadixPopover.Content>
    </RadixPopover.Portal>
  );
}

/** Толгойн текст-товч (`hr-link`, 13px). */
function Action({ type = "button", ...rest }: Omit<ComponentPropsWithRef<"button">, "className" | "style">) {
  return <button {...rest} type={type} className="hr-link hr-x-popover-action" />;
}

export { Root, Trigger, Content, Action, Close };
