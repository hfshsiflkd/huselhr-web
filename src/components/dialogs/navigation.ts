export const names = ["apply", "report", "share", "help", "quick", "register", "alert"] as const;
export type WindowName = (typeof names)[number];

export function selectedDialog(params: Pick<URLSearchParams, "get">) {
  return names.find((name) => params.get(name) === "1") ?? (params.get("mode") === "register" ? "register" : null);
}

let opener: HTMLElement | null = null;

export function changeDialog(name: WindowName | null, from?: HTMLElement) {
  const url = new URL(window.location.href);
  if (from && !selectedDialog(url.searchParams)) opener = from;
  names.forEach((flag) => url.searchParams.delete(flag));
  if (url.searchParams.get("mode") === "register") url.searchParams.delete("mode");
  if (name) url.searchParams.set(name, "1");
  history.replaceState(null, "", url);
}
export function closeDialog() {
  changeDialog(null);
}
export function restoreFocus(event: Event) {
  event.preventDefault();
  if (selectedDialog(new URLSearchParams(window.location.search))) return;
  if (opener?.isConnected) opener.focus();
  else {
    const heading = document.querySelector<HTMLElement>("main h1");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }
  opener = null;
}
