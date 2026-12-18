/**
 * Canonical, Open Graph-ийн суурь хаяг: `NEXT_PUBLIC_SITE_URL` (src/lib/env.ts шалгана).
 */
import type { Metadata } from "next";
import { getEnv } from "@/lib/env";

export const SITE_NAME = "ХҮСЭЛ HR";
export const SITE_DESCRIPTION = "Борлуулалт, түгээлтийн хөдөлмөр зуучлал";

export function siteUrl(): string {
  return getEnv().NEXT_PUBLIC_SITE_URL;
}

export function absoluteUrl(path: string): string {
  return new URL(path, siteUrl()).toString();
}

/** Хуудасны title, description, canonical, Open Graph-ийг нэг дор. `title` нь root-ийн «%s · ХҮСЭЛ HR» загвараар. */
export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  /** Нүүр: загваргүй бүтэн гарчиг. */
  absoluteTitle?: boolean;
}): Metadata {
  const url = absoluteUrl(path);
  const ogTitle = absoluteTitle ? title : `${title} · ${SITE_NAME}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "mn_MN",
      siteName: SITE_NAME,
      url,
      title: ogTitle,
      description,
    },
  };
}
