"use client";

import "@/styles/ds/tokens.css";
import "@/styles/ds/bundle.css";
import "@/styles/ds-extensions.css";
import "./globals.css";
import { SystemPage } from "@/components/layout/SystemPage";
import { SystemError } from "@/components/layout/SystemPage/SystemError";
import { golos } from "./fonts";

/**
 * Root layout өөрөө алдаа гаргасан үеийн Sys-500. Layout-ийг орлодог тул html, body, CSS, фонтоо өөрөө ачаална.
 * Толгой, хөлийг (PublicShell) санаатай оруулаагүй: алдаа тэндээс гарсан байж болно.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="mn" className={golos.variable}>
      <body className="hr-root">
        <title>Систем түр саатлаа · ХҮСЭЛ HR</title>
        <main id="main">
          <SystemPage code={500}>
            <SystemError retry={retry} />
          </SystemPage>
        </main>
      </body>
    </html>
  );
}
