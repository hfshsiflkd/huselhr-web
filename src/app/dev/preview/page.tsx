import { readFileSync } from "node:fs";
import { Suspense } from "react";
import path from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

/**
 * Хөгжүүлэлтийн хэрэгсэл: design/design-system/components/<name>/preview.html (/dev/preview?name=Tabs)-ийг апп-ын tokens.css,
 * bundle.css, Golos Text-тэй хамт localhost дээр харуулна. /dev/ui-тэй зэрэгцүүлж харьцуулахад
 * (CLAUDE.md 11: agent-browser зөвхөн localhost ба design/). Preview-ийн script ажиллахгүй. Production-д 404.
 */

const componentsDir = path.join(process.cwd(), "design", "design-system", "components");

export const metadata: Metadata = {
  title: "Preview",
  robots: { index: false, follow: false },
};

export default function DesignPreviewPage({ searchParams }: PageProps<"/dev/preview">) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  // searchParams нь runtime өгөгдөл: Cache Components-ийн дагуу Suspense дотор уншина.
  // (Динамик [name] сегмент dev-ийн static paths worker-ийг шаарддаг тул query ашигласан.)
  return (
    <Suspense>
      <Preview searchParams={searchParams} />
    </Suspense>
  );
}

async function Preview({ searchParams }: Pick<PageProps<"/dev/preview">, "searchParams">) {
  const { name } = await searchParams;
  if (typeof name !== "string" || !/^[A-Za-z]+$/.test(name)) {
    notFound();
  }
  let html: string;
  try {
    html = readFileSync(path.join(componentsDir, name, "preview.html"), "utf8");
  } catch {
    notFound();
  }
  const fragment = html.replace(/<script[\s\S]*?<\/script>/g, "");
  return <div dangerouslySetInnerHTML={{ __html: fragment }} />;
}
