import {
  APPLICATION_STATUSES,
  JOB_STATUSES,
  OFFER_STATUSES,
  StatusBadge,
  type ApplicationStatus,
  type JobStatus,
  type OfferStatus,
} from "@/components/ui/StatusBadge";
import { DemoBlock, DemoRow, DemoSection, DemoState } from "../_kit/Demo";

/** Preview-ийн хүснэгтийн эхний багана. */
const rowLabels: Record<ApplicationStatus, string> = {
  new: "Шинэ / Илгээсэн",
  seen: "Үзсэн",
  interview: "Ярилцлага",
  selected: "Сонгосон",
  rejected: "Татгалзсан",
  withdrawn: "Буцаасан",
};

/** design-system/components/StatusBadge/preview.html */
export function StatusBadgeDemo() {
  return (
    <DemoSection id="statusbadge" title="StatusBadge" source="StatusBadge">
      <DemoBlock title="Өргөдлийн төлөв (хоёр талд нэг өнгө)">
        {(Object.keys(APPLICATION_STATUSES) as ApplicationStatus[]).map((status) => (
          <DemoRow key={status}>
            <DemoState caption={`${rowLabels[status]} · Ажил олгогч`}>
              <StatusBadge status={status} side="employer" />
            </DemoState>
            <DemoState caption="Ажил горилогч">
              <StatusBadge status={status} side="seeker" />
            </DemoState>
          </DemoRow>
        ))}
      </DemoBlock>

      <DemoBlock title="Зарын төлөв">
        <DemoRow>
          {(Object.keys(JOB_STATUSES) as JobStatus[]).map((status) => (
            <StatusBadge key={status} kind="job" status={status} />
          ))}
        </DemoRow>
      </DemoBlock>

      <DemoBlock title="Саналын төлөв (content.md; preview-д байхгүй)">
        <DemoRow>
          {(Object.keys(OFFER_STATUSES) as OfferStatus[]).map((status) => (
            <StatusBadge key={status} kind="offer" status={status} />
          ))}
        </DemoRow>
      </DemoBlock>

      <DemoBlock title="Явцын мөр (горилогч)">
        <div className="small">
          Илгээсэн → Үзсэн → Ярилцлага → <b>Шийдвэр</b> (шийдэгдмэгц «Сонгогдсон» эсвэл «Сонгогдоогүй»)
        </div>
      </DemoBlock>
    </DemoSection>
  );
}
