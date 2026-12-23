"use client";
import { Lock, Search, Send } from "lucide-react";
import { parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";
import { useRef, useState } from "react";
import { Pager, usePaging } from "@/components/dashboard/List";
import { PanelError, PanelLoading } from "@/components/dashboard/PanelState";
import { Button, ButtonLink } from "@/components/ui/Button";
import { CandidateCard } from "@/components/ui/CandidateCard";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Notice } from "@/components/ui/Notice";
import { Segmented } from "@/components/ui/Segmented";
import { Select } from "@/components/ui/Select";
import { SkeletonItem } from "@/components/ui/Skeleton";
import { Tag } from "@/components/ui/Tag";
import { ApiError } from "@/lib/api/errors";
import { useCandidate, useCandidates } from "@/lib/api/queries/employer";
import { useTaxonomies } from "@/lib/api/queries/public";
import type { CandidateCard as Candidate, CandidateDetail, TaxonomyItem } from "@/lib/api/schema";
import { candidateIdentity, poolMeta } from "@/lib/employer/candidate";
import { formatDate } from "@/lib/format/date";
import { CandidateCv, CandidateFacts, CandidateHead } from "./CandidateProfile";
import { OfferDialog } from "./OfferDialog";
import s from "@/components/dashboard/Panel.module.css";
import c from "./candidates.module.css";

/** Салбарт ажилласан доод хугацаа (`minExperience` = `taxonomies.experience` id). */
const EXPERIENCE: TaxonomyItem[] = [
  { id: "1-3", label: "1-ээс дээш жил" },
  { id: "3-5", label: "3-аас дээш жил" },
  { id: "gt5", label: "5-аас дээш жил" },
];
/** URL: зөвхөн ангиллын id. Горилогчийн мэдээлэл URL-д орохгүй. */
const parsers = {
  type: parseAsStringLiteral(["full", "quick"]).withDefault("full"),
  prof: parseAsString.withDefault(""),
  loc: parseAsString.withDefault(""),
  exp: parseAsString.withDefault(""),
  license: parseAsString.withDefault(""),
};
const NO_FILTERS = { prof: null, loc: null, exp: null, license: null };

/** Emp-Pool: нэр, холбоо барих мэдээлэлгүй горилогчид. */
export function Pool() {
  const [filters, setFilters] = useQueryStates(parsers);
  const { params, setPage } = usePaging();
  const tx = useTaxonomies();
  const { type, prof, loc, exp, license } = filters;
  const query = useCandidates({
    ...params,
    profileType: type,
    ...(prof && { profession: prof }),
    ...(loc && { location: loc }),
    ...(exp && { minExperience: exp }),
    ...(license && { driverLicense: license }),
  });
  const [opened, setOpened] = useState<Candidate | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const { data } = query;

  function filter(patch: Parameters<typeof setFilters>[0]) {
    void setFilters(patch);
    setPage(1);
  }
  if (query.error instanceof ApiError && query.error.status === 403) return <NoAccess />;
  if (!data) return query.isError ? <PanelError retry={() => query.refetch()} /> : <PanelLoading title="Горилогчийн сан" />;

  const { counts, items, poolAccess } = data;
  const filtered = Boolean(prof || loc || exp || license);
  const select = (key: keyof typeof NO_FILTERS, label: string, all: string, options: TaxonomyItem[] | undefined) => (
    <Select label={label} busy={tx.isPending} value={filters[key]} onChange={(event) => filter({ [key]: event.target.value || null })}>
      <option value="">{all}</option>
      {options?.map((item) => (
        <option key={item.id} value={item.id}>
          {item.label}
        </option>
      ))}
    </Select>
  );

  return (
    <section className={"hr-card " + s.clip}>
      <div className={[s.pad, s.between, s.line].join(" ")}>
        <div>
          <h1 ref={heading} tabIndex={-1} className={"section-title " + s.focusTarget}>
            Горилогчийн сан
          </h1>
          <p className={"small " + s.muted + " " + s.mt4}>
            Нэр, холбоо барих мэдээлэл санал илгээж, горилогч зөвшөөрсний дараа харагдана.
          </p>
        </div>
        <Tag tone="ok">Идэвхтэй{poolAccess.until && ` · ${formatDate(poolAccess.until)} хүртэл`}</Tag>
      </div>
      <div className={[s.pad, s.line].join(" ")}>
        <Segmented
          label="Анкетын төрөл"
          value={type}
          onValueChange={(value) => filter({ type: value })}
          options={[
            { value: "full", label: `Бүрэн анкет (${counts.full})` },
            { value: "quick", label: `Товч бүртгэл (${counts.quick})` },
          ]}
        />
        <div className={s.four + " " + s.mt16}>
          {select("prof", "Ажил мэргэжил", "Бүх мэргэжил", tx.data?.professions)}
          {select("loc", "Байршил", "Бүх байршил", tx.data?.locations)}
          {select("exp", "Салбарт ажилласан", "Хамаагүй", EXPERIENCE)}
          {select("license", "Жолооны үнэмлэх", "Хамаагүй", tx.data?.driverLicenses.filter(({ id }) => id !== "any" && id !== "none"))}
        </div>
        <div className={s.between + " " + c.found}>
          <span role="status" className="body-strong">
            {counts.full + counts.quick} горилогч олдлоо
          </span>
          <button type="button" className={"hr-link small " + c.clear} disabled={!filtered} onClick={() => filter(NO_FILTERS)}>
            Шүүлтийг цэвэрлэх
          </button>
        </div>
      </div>
      <div aria-busy={query.isPlaceholderData || undefined} className={query.isPlaceholderData ? c.busy : undefined}>
        {items.map((candidate) => {
          const { title, initials } = candidateIdentity(candidate);
          return (
            <CandidateCard
              key={candidate.id}
              name={title}
              initials={initials}
              meta={poolMeta(candidate)}
              tags={candidate.highlights}
              score={candidate.matchScore ?? undefined}
              action={
                <Button
                  size="sm"
                  variant="sec"
                  aria-haspopup="dialog"
                  aria-label={`Анкет үзэх: ${title}, ${candidate.location.label}`}
                  onClick={() => setOpened(candidate)}
                >
                  Анкет үзэх
                </Button>
              }
            />
          );
        })}
        {items.length === 0 && (
          <EmptyState
            headingLevel={2}
            icon={Search}
            title={filtered ? "Тохирох горилогч олдсонгүй" : "Горилогч алга"}
            text={filtered ? "Шүүлтээ багасгаж дахин хайна уу." : "Шинэ анкет нэмэгдэхэд энд харагдана."}
          />
        )}
      </div>
      <Pager data={data} go={setPage} />
      {opened && <PoolDialog key={opened.id} card={opened} onClose={() => setOpened(null)} />}
    </section>
  );
}

function NoAccess() {
  return (
    <section className="hr-card">
      <EmptyState
        headingLevel={1}
        icon={Lock}
        title="Горилогчийн сангийн эрх идэвхгүй байна"
        text="Эрхээ нээлгэх бол зуучлалын ажилтантай мессежээр холбогдоно уу."
      >
        <ButtonLink href="/employer/messages">Мессеж бичих</ButtonLink>
      </EmptyState>
    </section>
  );
}

/** Dlg-Cand (горилогчийн сан): шат, тэмдэглэлийн оронд «Санал илгээх». */
function PoolDialog({ card, onClose }: { card: Candidate; onClose: () => void }) {
  const query = useCandidate(card.id);
  const [offering, setOffering] = useState(false);
  const detail = query.data;
  const pending = detail?.offer?.status === "new";
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Content title="Горилогчийн анкет" size="lg">
        <Dialog.Body>
          {detail ? (
            <>
              <CandidateHead candidate={detail} subtitle={poolSubtitle(detail)} score={detail.matchScore} />
              {pending && (
                <div className={s.mt16}>
                  <Notice tone="info">Санал илгээсэн. Горилогчийн хариуг хүлээж байна.</Notice>
                </div>
              )}
              <CandidateFacts candidate={detail} />
              <CandidateCv candidate={detail} />
            </>
          ) : query.isError ? (
            <ErrorState headingLevel={3} title="Анкет ачаалж чадсангүй" onRetry={() => query.refetch()} />
          ) : (
            <div role="status" aria-label="Анкет ачаалж байна">
              <SkeletonItem />
            </div>
          )}
        </Dialog.Body>
        <Dialog.Footer>
          <Button variant="sec" onClick={onClose}>
            Хаах
          </Button>
          <Button icon={Send} disabled={!detail || pending} onClick={() => setOffering(true)}>
            Санал илгээх
          </Button>
        </Dialog.Footer>
        {offering && <OfferDialog candidateId={card.id} title={candidateIdentity(card).title} onClose={() => setOffering(false)} />}
      </Dialog.Content>
    </Dialog.Root>
  );
}

/** Нэр харагдаж буй (санал зөвшөөрсөн) бол мэргэжлийг тайлбарт нэмнэ. */
function poolSubtitle(candidate: CandidateDetail): string {
  const named = candidateIdentity(candidate).title !== candidate.desiredOccupations.join(", ");
  return [...(named ? [candidate.desiredOccupations.join(", ")] : []), ...poolMeta(candidate)].join(" · ");
}
