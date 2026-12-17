import type { ComponentPropsWithRef, ReactNode } from "react";

export interface NotificationItemProps
  extends Omit<ComponentPropsWithRef<"button">, "className" | "style" | "children"> {
  /** Уншаагүй: тод текст + `brand` цэг + `brand-tint-1` дэвсгэр + далд «Уншаагүй: » (зөвхөн өнгөөр ялгахгүй). */
  unread?: boolean;
  /** Агуулгын дүрмийн огноо («Өнөөдөр», «2 хоногийн өмнө», «2026.12.09»). */
  date: ReactNode;
  children: ReactNode;
}

/** Мэдэгдлийн мөр (`hr-nitem`), Popover доторх жагсаалтад. */
export function NotificationItem({ unread = false, date, type = "button", children, ...rest }: NotificationItemProps) {
  return (
    <button {...rest} type={type} className="hr-nitem" data-unread={unread ? "true" : undefined}>
      <span className="hr-nitem__dot" aria-hidden="true"></span>
      <span>
        {unread && <span className="hr-sr">Уншаагүй: </span>}
        <span className="hr-nitem__text">{children}</span>
        <span className="hr-nitem__date">{date}</span>
      </span>
    </button>
  );
}
