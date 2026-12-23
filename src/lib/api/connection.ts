/** Сайт руу хүрч байгаа эсэх. `navigator.onLine` Wi-Fi-д холбогдсон ч интернэтгүй үед `true` тул бодит хүсэлт явуулна. */
export async function isConnected(): Promise<boolean> {
  try {
    await fetch("/icon.png", { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(5_000) });
    return true;
  } catch {
    return false;
  }
}
