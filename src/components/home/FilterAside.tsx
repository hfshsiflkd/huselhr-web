"use client";

import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { CLEAR_FILTERS_PATCH } from "@/lib/jobs/filters";
import { FilterSections, type FilterDraft } from "./FilterSections";
import { useJobFilters } from "./JobFiltersContext";
import type { FilterOptions, JobFacets } from "./types";
import styles from "./home.module.css";

const EMPTY_DRAFT: FilterDraft = { prof: [], loc: [], lvl: [], type: [], quick: [], salaryMin: null, salaryMax: null };

function AsideFrame({ onClear, children }: { onClear?: () => void; children: ReactNode }) {
  return (
    <aside className={cx("hr-card", styles.filters)} aria-label="Шүүлтүүр">
      <div className={styles.filtersHead}>
        <h2 className="card-title">Шүүлтүүр</h2>
        <button type="button" className={cx("hr-link small", styles.clear)} onClick={onClear}>
          Цэвэрлэх
        </button>
      </div>
      {children}
    </aside>
  );
}

/** Desktop-ийн шүүлтүүрийн багана (≥1100px). Сонголт бүр URL-ийг шууд өөрчилнө. */
export function FilterAside({ options, facets }: { options: FilterOptions; facets: JobFacets }) {
  const { filters, update } = useJobFilters();
  return (
    <AsideFrame onClear={() => update(CLEAR_FILTERS_PATCH)}>
      <FilterSections
        options={options}
        facets={facets}
        value={filters}
        onListChange={(key, next) => update({ [key]: next.length ? next : null })}
        onSalaryChange={(salaryMin, salaryMax) => update({ salaryMin, salaryMax })}
      />
    </AsideFrame>
  );
}

/** Suspense fallback ба ачаалж буй төлөв (State-Home-Loading): шүүлтгүй тоотой, сонголтгүй. */
export function FilterAsideFallback({ options, facets }: { options: FilterOptions; facets: JobFacets }) {
  return (
    <AsideFrame>
      <FilterSections
        options={options}
        facets={facets}
        value={EMPTY_DRAFT}
        onListChange={() => undefined}
        onSalaryChange={() => undefined}
      />
    </AsideFrame>
  );
}
