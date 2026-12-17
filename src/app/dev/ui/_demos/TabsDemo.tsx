import { Tabs, TabsNav, type TabsNavItem } from "@/components/ui/Tabs";
import { DemoBlock, DemoRow, DemoSection, DemoState } from "../_kit/Demo";

const employerSections: TabsNavItem[] = [
  { href: "#tabs-overview", label: "Тойм" },
  { href: "#tabs-ads", label: "Миний зарууд", count: 6 },
  { href: "#tabs-apps", label: "Ирсэн өргөдөл", badge: { count: 3, tone: "unread" } },
  { href: "#tabs-pool", label: "Горилогчийн сан" },
  { href: "#tabs-stats", label: "Статистик" },
  { href: "#tabs-org", label: "Байгууллагын мэдээлэл" },
  { href: "#tabs-settings", label: "Тохиргоо" },
  { href: "#tabs-help", label: "Тусламж" },
];

const seekerSections: TabsNavItem[] = [
  { href: "#seeker-overview", label: "Тойм" },
  { href: "#seeker-cv", label: "Миний анкет" },
  { href: "#seeker-offers", label: "Ирсэн санал", badge: { count: 1, tone: "unread" } },
  { href: "#seeker-apps", label: "Илгээсэн өргөдөл", badge: { count: 2, tone: "count" } },
  { href: "#seeker-saved", label: "Хадгалсан зар" },
  { href: "#seeker-settings", label: "Тохиргоо" },
];

/**
 * design-system/components/Tabs/preview.html. Hover, фокусыг хулгана, гараар шалгана:
 * ←→ (босоод ↑↓) Home End; «Бусад ▾» Enter/↓ нээж, ↑↓ шилжиж, Esc хааж фокусыг товч руу буцаана.
 */
export function TabsDemo() {
  return (
    <DemoSection id="tabs" title="Tabs" source="Tabs">
      <DemoBlock>
        <DemoState caption="Хэвтээ: сонгогдсон · идэвхгүй" stretch>
          <Tabs.Root defaultValue="all">
            <Tabs.List label="Зарын төрөл">
              <Tabs.Tab value="all" count={18}>
                Бүх зар
              </Tabs.Tab>
              <Tabs.Tab value="new" count={4}>
                Шинээр нэмэгдсэн
              </Tabs.Tab>
              <Tabs.Tab value="day" count={2}>
                Өдрийн ажил
              </Tabs.Tab>
              <Tabs.Tab value="intern" count={0} disabled>
                Дадлага
              </Tabs.Tab>
            </Tabs.List>
          </Tabs.Root>
        </DemoState>
      </DemoBlock>

      <DemoBlock>
        <DemoState caption="Таблет (768–1099px): багтахгүй табууд «Бусад ▾» цэс рүү орно · утсанд «Хэсэг: … ▾»" stretch>
          <TabsNav
            label="Ажил олгогчийн самбар"
            items={employerSections}
            currentHref="#tabs-overview"
            visibleCount={4}
          />
        </DemoState>
      </DemoBlock>

      <DemoBlock>
        <DemoState caption="Таблет: сонгосон хэсэг «Бусад» дотор байвал товч тэр хэсгийн нэрийг харуулна" stretch>
          <TabsNav
            label="Ажил олгогчийн самбар (сонгосон хэсэг Бусад дотор)"
            items={employerSections}
            currentHref="#tabs-stats"
            visibleCount={4}
          />
        </DemoState>
      </DemoBlock>

      <DemoRow alignStart>
        <DemoState caption="Босоо (самбарын цэс, desktop ≥1100px)">
          <Tabs.Root defaultValue="apps" orientation="vertical">
            <Tabs.List label="Миний самбар">
              <Tabs.Tab value="overview">Тойм</Tabs.Tab>
              <Tabs.Tab value="cv">Миний анкет</Tabs.Tab>
              <Tabs.Tab value="offers" badge={{ count: 1, tone: "unread" }}>
                Ирсэн санал
              </Tabs.Tab>
              <Tabs.Tab value="apps" badge={{ count: 2, tone: "count" }}>
                Илгээсэн өргөдөл
              </Tabs.Tab>
              <Tabs.Tab value="saved">Хадгалсан зар</Tabs.Tab>
            </Tabs.List>
          </Tabs.Root>
        </DemoState>
        <DemoState caption="Утсанд (≤767px): «Хэсэг: … ▾» сонгогч (өргөн дэлгэцэнд табууд)" stretch>
          <TabsNav label="Миний самбар" items={seekerSections} currentHref="#seeker-apps" />
        </DemoState>
      </DemoRow>
    </DemoSection>
  );
}
