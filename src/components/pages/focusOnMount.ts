/**
 * Илгээсний дараах мэдэгдэл рүү focus шилжүүлэх ref (тогтвортой функц: зөвхөн mount үед дуудагдана).
 * Маягт алга болоход focus body руу унахгүй, дэлгэц уншигч үр дүнг уншина.
 */
export function focusOnMount(node: HTMLElement | null): void {
  node?.focus();
}
