import { House, Search, SearchX } from "lucide-react";
import { SystemPage } from "@/components/layout/SystemPage";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

/** Sys-404-ийн агуулга (хуудасны хүрээгүй). */
export function NotFoundPage() {
  return (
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
  );
}
