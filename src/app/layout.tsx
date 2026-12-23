// CSS-ийн дараалал импортын дарааллаар тогтоно: дизайн систем компонентын CSS Module-ээс өмнө байх ёстой (production build).
import "@/styles/ds/tokens.css";
import "@/styles/ds/bundle.css";
import "@/styles/ds-extensions.css";
import "./globals.css";
import { Suspense } from "react";
import { DialogHost } from "@/components/dialogs/DialogHost";
import { OfflineBanner } from "@/components/layout/Offline";
import { AuthProvider } from "@/components/auth/AuthProvider";
import type { Metadata } from "next";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { ToastProvider, ToastRegion } from "@/components/ui/Toast";
import { QueryProvider } from "@/lib/api/queries/provider";
import { SITE_DESCRIPTION, SITE_NAME, siteUrl } from "@/lib/seo/site";
import { golos } from "./fonts";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  openGraph: { type: "website", locale: "mn_MN", siteName: SITE_NAME },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn" className={golos.variable}>
      <body className="hr-root">
        <a className="hr-btn hr-btn--pri hr-x-skip" href="#main">
          Үндсэн агуулга руу
        </a>
        <NuqsAdapter>
          <QueryProvider>
            <ToastProvider>
              <OfflineBanner />
              <AuthProvider>
                {children}
                <Suspense>
                  <DialogHost />
                </Suspense>
              </AuthProvider>
              <ToastRegion stacked />
            </ToastProvider>
          </QueryProvider>
        </NuqsAdapter>
      </body>
    </html>
  );
}
