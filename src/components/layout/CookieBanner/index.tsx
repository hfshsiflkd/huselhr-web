"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import { cookieNotice } from "@/config/site";
import styles from "./CookieBanner.module.css";

const CHANGE_EVENT = "hr:cookie-notice";

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

function isDismissed(): boolean {
  return document.cookie.split("; ").some((entry) => entry.startsWith(`${cookieNotice.name}=`));
}

/** Server ба hydration: харуулахгүй (хуудас статик хэвээр, cookie уншихгүй). Дараа нь browser-ийн cookie-гоор. */
function isDismissedOnServer(): boolean {
  return true;
}

export function dismissCookieNotice() {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${cookieNotice.name}=1; Max-Age=${cookieNotice.maxAgeSeconds}; Path=/; SameSite=Lax${secure}`;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/**
 * Күүкины мэдэгдэл (Pub-Job-Cookie-M, `.s-cookie`). Зөвхөн шаардлагатай күүки тул зөвшөөрөл биш, мэдэгдэл:
 * «Ойлголоо» дарахад `hr_cookie_notice=1` (хувийн мэдээлэлгүй) хадгалаад дахин гаргахгүй.
 */
export function CookieBanner() {
  const dismissed = useSyncExternalStore(subscribe, isDismissed, isDismissedOnServer);
  if (dismissed) return null;
  return (
    <div className={styles.cookie} role="region" aria-label="Күүки">
      <p className={styles.text}>
        Сайтыг ажиллуулахад шаардлагатай күүки ашигладаг. <Link href="/privacy">Дэлгэрэнгүй</Link>
      </p>
      <Button variant="sec" size="sm" onClick={dismissCookieNotice}>
        Ойлголоо
      </Button>
    </div>
  );
}
