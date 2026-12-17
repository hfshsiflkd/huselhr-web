import type { Metadata } from "next";
import { Golos_Text } from "next/font/google";
import "@/styles/ds/tokens.css";
import "@/styles/ds/bundle.css";
import "@/styles/ds-extensions.css";
import "./globals.css";

const golos = Golos_Text({
  subsets: ["cyrillic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-golos",
});

export const metadata: Metadata = {
  title: { default: "ХҮСЭЛ HR", template: "%s · ХҮСЭЛ HR" },
  description: "Борлуулалт, түгээлтийн хөдөлмөр зуучлал",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn" className={golos.variable}>
      <body className="hr-root">{children}</body>
    </html>
  );
}
