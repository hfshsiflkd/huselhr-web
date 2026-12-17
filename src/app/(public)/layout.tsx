import { PublicShell } from "@/components/layout/PublicShell";

/** Нийтийн хуудсуудын хүрээ: толгой, хөл, утасны доод цэс (D-001). Хуудсууд 3-р үе шатанд нэмэгдэнэ. */
export default function PublicLayout({ children }: LayoutProps<"/">) {
  return <PublicShell>{children}</PublicShell>;
}
