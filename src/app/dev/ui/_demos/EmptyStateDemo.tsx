import { Bell, Bookmark, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { DemoGrid, DemoSection, DemoState } from "../_kit/Demo";

/** design-system/components/EmptyState/preview.html. Шүүлтийн хоосон ба анхны хоосон төлвийг өөр текстээр ялгана. */
export function EmptyStateDemo() {
  return (
    <DemoSection id="emptystate" title="EmptyState" source="EmptyState">
      <DemoGrid>
        <DemoState caption="Шүүлтэд тохирох зар алга" stretch>
          <div className="hr-card">
            <EmptyState
              icon={Search}
              title="Таны шүүлтэд тохирох зар одоогоор алга"
              text="Шүүлтээ өөрчилж үзээрэй, эсвэл шинэ зар гармагц мэдэгдэл аваарай."
            >
              <Button variant="sec">Шүүлтүүр цэвэрлэх</Button>
              <Button variant="pri" icon={Bell}>
                Зарын мэдэгдэл авах
              </Button>
            </EmptyState>
          </div>
        </DemoState>
        <DemoState caption="Анхны хоосон (самбар)" stretch>
          <div className="hr-card">
            <EmptyState
              icon={Bookmark}
              title="Хадгалсан зар алга"
              text="Зарын баруун дээд буланд байгаа тэмдэг дээр дарж хадгална."
            >
              <Button variant="sec">Ажлын зар үзэх</Button>
            </EmptyState>
          </div>
        </DemoState>
      </DemoGrid>
    </DemoSection>
  );
}
