"use client";

import { useId, useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/Badge";
import { Checkbox } from "@/components/ui/Checkbox";
import { cx } from "@/lib/cx";
import type { ListKey } from "@/lib/jobs/filters";
import { facetCount, type FacetCount, type FilterOptions, type JobFacets, type TaxonomyItem } from "./types";
import styles from "./home.module.css";

export interface FilterDraft {
  prof: string[];
  loc: string[];
  lvl: string[];
  type: string[];
  quick: string[];
  salaryMin: number | null;
  salaryMax: number | null;
}

export interface FilterSectionsProps {
  options: FilterOptions;
  facets: JobFacets;
  value: FilterDraft;
  onListChange: (key: ListKey, next: string[]) => void;
  onSalaryChange: (min: number | null, max: number | null) => void;
  /** Sheet-д: «Шуурхай шүүлт» хэсэг эхэнд (утсанд hero-д зөвхөн 2 харагддаг тул). */
  includeQuick?: boolean;
}

/** Мөр бүрийн дээд тоо (Pub-Home: мэргэжил 5 + «Бүгдийг харах (14)», байршил 4 + «Бүгдийг харах (15)»). */
const LIMITS: Partial<Record<ListKey, number>> = { prof: 5, loc: 4 };

function parseMoney(raw: string): number | null {
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return null;
  const value = Number(digits);
  return Number.isSafeInteger(value) ? value : null;
}

function CheckList({
  title,
  listKey,
  items,
  counts,
  selected,
  onChange,
}: {
  title: string;
  listKey: ListKey;
  items: readonly TaxonomyItem[];
  counts: readonly FacetCount[];
  selected: readonly string[];
  onChange: (key: ListKey, next: string[]) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const headingId = useId();
  const limit = LIMITS[listKey];
  const visible =
    expanded || !limit
      ? items
      : items.filter((item, index) => index < limit || selected.includes(item.id));
  const hidden = items.length - visible.length;

  return (
    <div className={styles.fsec} role="group" aria-labelledby={headingId}>
      <h3 id={headingId}>
        {title}
        {selected.length > 0 && (
          <>
            <Badge count={selected.length} decorative />
            <span className="hr-sr">, {selected.length} сонгосон</span>
          </>
        )}
      </h3>
      {visible.map((item) => {
        const count = facetCount(counts, item.id);
        const checked = selected.includes(item.id);
        return (
          <Checkbox
            key={item.id}
            label={<span>{item.label}</span>}
            count={count}
            checked={checked}
            // 0 илэрцтэй сонголт идэвхгүй. Сонгосон бол хасах боломжтой хэвээр.
            disabled={count === 0 && !checked}
            onChange={(event) =>
              onChange(
                listKey,
                event.currentTarget.checked ? [...selected, item.id] : selected.filter((id) => id !== item.id),
              )
            }
          />
        );
      })}
      {limit && hidden > 0 && (
        <button type="button" className={cx("hr-link small", styles.more)} onClick={() => setExpanded(true)}>
          Бүгдийг харах ({items.length})
        </button>
      )}
    </div>
  );
}

function SalaryRange({
  min,
  max,
  onChange,
}: {
  min: number | null;
  max: number | null;
  onChange: (min: number | null, max: number | null) => void;
}) {
  const headingId = useId();
  const hintId = useId();
  const [minText, setMinText] = useState(min === null ? "" : String(min));
  const [maxText, setMaxText] = useState(max === null ? "" : String(max));

  function commit() {
    let nextMin = parseMoney(minText);
    let nextMax = parseMoney(maxText);
    if (nextMin !== null && nextMax !== null && nextMin > nextMax) [nextMin, nextMax] = [nextMax, nextMin];
    setMinText(nextMin === null ? "" : String(nextMin));
    setMaxText(nextMax === null ? "" : String(nextMax));
    if (nextMin !== min || nextMax !== max) onChange(nextMin, nextMax);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    commit();
  }

  return (
    <form
      className={styles.fsec}
      role="group"
      aria-labelledby={headingId}
      onSubmit={handleSubmit}
      // Фокус хэсгээс гарахад л хэрэглэнэ (Доод → Дээд шилжихэд биш).
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) commit();
      }}
    >
      <h3 id={headingId}>Сарын цалин</h3>
      <div className={styles.salaryRow}>
        <input
          className="hr-input"
          type="text"
          inputMode="numeric"
          placeholder="Доод"
          aria-label="Доод цалин"
          aria-describedby={hintId}
          value={minText}
          onChange={(event) => setMinText(event.currentTarget.value)}
        />
        <span className={styles.muted} aria-hidden="true">
          –
        </span>
        <input
          className="hr-input"
          type="text"
          inputMode="numeric"
          placeholder="Дээд"
          aria-label="Дээд цалин"
          aria-describedby={hintId}
          value={maxText}
          onChange={(event) => setMaxText(event.currentTarget.value)}
        />
        {/* Enter-ээр илгээх (харагдахгүй товч). */}
        <button type="submit" className="hr-sr" tabIndex={-1}>
          Хэрэглэх
        </button>
      </div>
      <p id={hintId} className={cx("hr-hint", styles.salaryHint)}>
        Төгрөгөөр. «Цалин тохиролцоно» зарууд мөн харагдана.
      </p>
    </form>
  );
}

/**
 * Шүүлтүүрийн хэсгүүд (`.s-filters` > `.s-fsec`): desktop-ийн багана ба Dlg-Filters хоёулаа.
 * Controlled: баганад утга нь URL, Sheet-д түр төлөв («N зар харах» дарахад URL руу).
 */
export function FilterSections({ options, facets, value, onListChange, onSalaryChange, includeQuick }: FilterSectionsProps) {
  return (
    <>
      {includeQuick && (
        <CheckList
          title="Шуурхай шүүлт"
          listKey="quick"
          items={options.quickFilters}
          counts={facets.quickFilters}
          selected={value.quick}
          onChange={onListChange}
        />
      )}
      <CheckList
        title="Ажил мэргэжил"
        listKey="prof"
        items={options.professions}
        counts={facets.professions}
        selected={value.prof}
        onChange={onListChange}
      />
      <CheckList
        title="Байршил"
        listKey="loc"
        items={options.locations}
        counts={facets.locations}
        selected={value.loc}
        onChange={onListChange}
      />
      <SalaryRange
        key={`${value.salaryMin}-${value.salaryMax}`}
        min={value.salaryMin}
        max={value.salaryMax}
        onChange={onSalaryChange}
      />
      <CheckList
        title="Албан тушаалын түвшин"
        listKey="lvl"
        items={options.levels}
        counts={facets.levels}
        selected={value.lvl}
        onChange={onListChange}
      />
      <CheckList
        title="Ажлын цаг"
        listKey="type"
        items={options.schedules}
        counts={facets.schedules}
        selected={value.type}
        onChange={onListChange}
      />
    </>
  );
}
