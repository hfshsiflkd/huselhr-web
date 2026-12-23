import type { Metadata } from "next";
import { NotFoundPage } from "@/components/layout/NotFoundPage";
import { PublicShell } from "@/components/layout/PublicShell";

export const metadata: Metadata = {
  title: "Хуудас олдсонгүй",
};

/** Sys-404 (`Sys-404-D`, `Sys-404-M`). Олдоогүй бүх хаяг ба `notFound()`. Зочны хүрээтэй. */
export default function NotFound() {
  return (
    <PublicShell>
      <NotFoundPage />
    </PublicShell>
  );
}
