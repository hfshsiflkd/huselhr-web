"use client";

import { useRef, type ComponentPropsWithRef, type FormEvent, type ReactNode } from "react";
import { ChevronDown, ChevronRight, Search } from "lucide-react";
import { Icon } from "@/components/ui/Icon";
import { cx } from "@/lib/cx";
import { Q_MAX } from "@/lib/jobs/filters";
import { useJobFilters } from "./JobFiltersContext";
import { FilterSheet } from "./FilterSheet";
import type { FilterOptions, JobFacets } from "./types";
import styles from "./home.module.css";

const ALL_LOCATIONS = "";

interface SearchValues {
  q: string;
  /** Нэг байршил сонгосон үед л select-д харагдана, олон бол «Бүх байршил». */
  loc: string;
}

interface HeroSearchFormProps {
  options: Pick<FilterOptions, "locations">;
  values: SearchValues;
  /** Байхгүй бол (JS ачаалагдахаас өмнө, Suspense fallback) энгийн GET маягт `/?q=&loc=` болж ажиллана. */
  onSearch?: (values: SearchValues & { locChanged: boolean }) => void;
}

/** Hero хайлт (`.s-search`): түлхүүр үг, байршил, «Хайх» (light lg). */
export function HeroSearchForm({ options, values, onSearch }: HeroSearchFormProps) {
  const initialLoc = useRef(values.loc);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (!onSearch) return;
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const q = String(data.get("q") ?? "").trim().slice(0, Q_MAX);
    const loc = String(data.get("loc") ?? ALL_LOCATIONS);
    onSearch({ q, loc, locChanged: loc !== initialLoc.current });
  }

  return (
    <form className={styles.search} role="search" action="/" method="get" onSubmit={handleSubmit}>
      <label className={styles.q}>
        <span className="hr-sr">Түлхүүр үг</span>
        <Icon icon={Search} size={18} />
        <input
          key={values.q}
          className="hr-input"
          type="search"
          name="q"
          maxLength={Q_MAX}
          defaultValue={values.q}
          placeholder="Ажлын байр, бүтээгдэхүүн, байгууллага"
          enterKeyHint="search"
        />
      </label>
      <label className={styles.loc}>
        <span className="hr-sr">Байршил</span>
        <span className="hr-select-wrap">
          <select key={values.loc} className="hr-select" name="loc" defaultValue={values.loc}>
            <option value={ALL_LOCATIONS}>Бүх байршил</option>
            {options.locations.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
          <Icon icon={ChevronDown} />
        </span>
      </label>
      <button type="submit" className="hr-btn hr-btn--light hr-btn--lg">
        Хайх
      </button>
    </form>
  );
}

interface QuickFilterRowProps {
  options: FilterOptions;
  selected: readonly string[];
  onToggle?: (id: string, pressed: boolean) => void;
  /** Утсанд «Бүгд (7)» (Dlg-Filters). Fallback-д товч л харагдана. */
  allTrigger: ReactNode;
}

/** Шуурхай шүүлт (`.s-quick`): утсанд эхний 2 + «Бүгд (7)». */
export function QuickFilterRow({ options, selected, onToggle, allTrigger }: QuickFilterRowProps) {
  return (
    <div className={styles.quick}>
      <span className={styles.ql}>Шуурхай шүүлт:</span>
      {options.quickFilters.map((item, index) => {
        const pressed = selected.includes(item.id);
        return (
          <button
            key={item.id}
            type="button"
            className={cx(styles.qf, index >= 2 && styles.qfX)}
            aria-pressed={pressed}
            onClick={onToggle ? () => onToggle(item.id, !pressed) : undefined}
          >
            {item.label}
          </button>
        );
      })}
      {allTrigger}
    </div>
  );
}

/** «Бүгд (7)» товч (утсанд л харагдана). */
export function QuickAllButton({ count, ...props }: { count: number } & ComponentPropsWithRef<"button">) {
  return (
    <button type="button" {...props} className={cx(styles.qf, styles.qfAll)} aria-haspopup="dialog">
      Бүгд ({count})
      <Icon icon={ChevronRight} />
    </button>
  );
}

interface HeroControlsProps {
  options: FilterOptions;
  /** Шүүлтгүй үеийн тоо (Sheet-ийн сонголтын тоо, Suspense-ийн өмнө). */
  facets: JobFacets;
}

/** URL-тай холбосон хайлт + шуурхай шүүлт (Suspense дотор: useSearchParams). */
export function HeroControls({ options, facets }: HeroControlsProps) {
  const { filters, update } = useJobFilters();
  const loc = filters.loc.length === 1 ? filters.loc[0] : ALL_LOCATIONS;

  return (
    <>
      <HeroSearchForm
        options={options}
        values={{ q: filters.q, loc }}
        onSearch={({ q, loc: nextLoc, locChanged }) =>
          update({ q: q || null, ...(locChanged ? { loc: nextLoc ? [nextLoc] : null } : {}) })
        }
      />
      <QuickFilterRow
        options={options}
        selected={filters.quick}
        onToggle={(id, pressed) => {
          const next = pressed ? [...filters.quick, id] : filters.quick.filter((value) => value !== id);
          update({ quick: next.length ? next : null });
        }}
        allTrigger={
          <FilterSheet options={options} facets={facets} trigger={<QuickAllButton count={options.quickFilters.length} />} />
        }
      />
    </>
  );
}

/** Suspense fallback: ижил бүтэц, утгагүй (CLS-гүй). */
export function HeroControlsFallback({ options }: { options: FilterOptions }) {
  return (
    <>
      <HeroSearchForm options={options} values={{ q: "", loc: ALL_LOCATIONS }} />
      <QuickFilterRow
        options={options}
        selected={[]}
        allTrigger={<QuickAllButton count={options.quickFilters.length} />}
      />
    </>
  );
}
