import type { Metadata } from "next";
import "@/styles/ds/tokens.css";
import "@/styles/ds/bundle.css";
import "@/styles/ds-extensions.css";
import "./globals.css";
import { QueryProvider } from "@/lib/api/queries/provider";
import { golos } from "./fonts";

export const metadata: Metadata = {
  title: { default: "ХҮСЭЛ HR", template: "%s · ХҮСЭЛ HR" },
  description: "Борлуулалт, түгээлтийн хөдөлмөр зуучлал",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn" className={golos.variable}>
      <body className="hr-root">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
