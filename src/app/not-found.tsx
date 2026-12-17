import type { Metadata } from "next";
import { House, Search, SearchX } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { SystemPage } from "@/components/layout/SystemPage";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata: Metadata = {
  title: "Хуудас олдсонгүй",
};

/** Sys-404 (`Sys-404-D`, `Sys-404-M`). Олдоогүй бүх хаяг ба `notFound()`. Зочны хүрээтэй. */
export default function NotFound() {
  return (
    <PublicShell>
      <SystemPage code={404}>
        <EmptyState
          icon={SearchX}
          headingLevel={1}
          title="Хуудас олдсонгүй"
          text="Хаяг буруу эсвэл зар хаагдсан байж магадгүй. Ажлын зар хуудаснаас хайж үзнэ үү."
        >
          <ButtonLink href="/" variant="sec" icon={House}>
            Нүүр хуудас
          </ButtonLink>
          <ButtonLink href="/" variant="pri" icon={Search}>
            Ажлын зар хайх
          </ButtonLink>
        </EmptyState>
      </SystemPage>
    </PublicShell>
  );
}
