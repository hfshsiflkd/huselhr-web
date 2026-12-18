"use client";

import { openDialog } from "@/components/dialogs/Actions";
import { Bell, ChevronDown, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Tag";
import { Icon } from "@/components/ui/Icon";
import { cx } from "@/lib/cx";
import { CLEAR_FILTERS_PATCH, countActiveFilters, filterChips, type JobSort } from "@/lib/jobs/filters";
import { FilterSheet, sheetTitle } from "./FilterSheet";
import { useJobFilters } from "./JobFiltersContext";
import type { FilterOptions, JobFacets } from "./types";
import styles from "./home.module.css";

/**
 * «Зарын мэдэгдэл» (Dlg-Alert).
 */
export function AlertButton() {
  return (
    <button type="button" className="hr-btn hr-btn--sec" aria-label="Зарын мэдэгдэл авах" onClick={openDialog("alert")}>
      <Icon icon={Bell} />
      <span className={styles.hideSm}>Зарын мэдэгдэл</span>
    </button>
  );
}

function SortSelect({ options, value, onChange }: { options: FilterOptions; value: JobSort; onChange?: (value: JobSort) => void }) {
  return (
    <label className={styles.sort}>
      <span className="hr-sr">Эрэмбэлэх</span>
      <span className="hr-select-wrap">
        <select
          className="hr-select"
          value={value}
          disabled={!onChange}
          onChange={(event) => onChange?.(event.currentTarget.value === "salary" ? "salary" : "newest")}
        >
          {options.jobSorts.map((sort) => (
            <option key={sort.id} value={sort.id}>
              {sort.label}
            </option>
          ))}
        </select>
        <Icon icon={ChevronDown} />
      </span>
    </label>
  );
}

/** «Шүүлтүүр (2)» (<1100px), «Зарын мэдэгдэл», эрэмбэ. */
export function ListTools({ options, facets }: { options: FilterOptions; facets: JobFacets }) {
  const { filters, update } = useJobFilters();
  const active = countActiveFilters(filters);
  return (
    <div className={styles.tools}>
      <span className={styles.onlyNarrow}>
        <FilterSheet
          options={options}
          facets={facets}
          trigger={
            <Button variant="sec" icon={SlidersHorizontal}>
              {sheetTitle(active)}
            </Button>
          }
        />
      </span>
      <AlertButton />
      <SortSelect options={options} value={filters.sort} onChange={(sort) => update({ sort: sort === "newest" ? null : sort })} />
    </div>
  );
}

/** Ачаалж буй, алдааны үеийн хэрэгсэл (идэвхгүй эрэмбэ, тоогүй «Шүүлтүүр»). */
export function StaticListTools({ options }: { options: FilterOptions }) {
  return (
    <div className={styles.tools}>
      <span className={styles.onlyNarrow}>
        <Button variant="sec" icon={SlidersHorizontal} disabled>
          Шүүлтүүр
        </Button>
      </span>
      <AlertButton />
      <SortSelect options={options} value="newest" />
    </div>
  );
}

/**
 * Сонгосон шүүлтийн chip + «Бүгдийг цэвэрлэх». Утсанд нуугдана (Pub-Home-M), харин 0 илэрцтэй үед харагдана
 * (Pub-Home-Empty: юу шүүснийг харуулна).
 */
export function SelectedChips({ options, showOnMobile = false }: { options: FilterOptions; showOnMobile?: boolean }) {
  const { filters, update } = useJobFilters();
  const chips = filterChips(filters, {
    prof: options.professions,
    loc: options.locations,
    lvl: options.levels,
    type: options.schedules,
    quick: options.quickFilters,
  });
  if (chips.length === 0) return null;
  return (
    <div className={cx(styles.chips, !showOnMobile && styles.chipsSel)}>
      {chips.map((chip) => (
        <Chip key={chip.key} removeLabel={`${chip.label} шүүлтийг хасах`} onRemove={() => update(chip.remove)}>
          {chip.label}
        </Chip>
      ))}
      <button type="button" className={cx("hr-link small", styles.clearAll)} onClick={() => update(CLEAR_FILTERS_PATCH)}>
        Бүгдийг цэвэрлэх
      </button>
    </div>
  );
}

/** Pub-Home-Empty-ийн «Шүүлтүүр цэвэрлэх». */
export function ClearFiltersButton() {
  const { update } = useJobFilters();
  return (
    <Button variant="sec" onClick={() => update(CLEAR_FILTERS_PATCH)}>
      Шүүлтүүр цэвэрлэх
    </Button>
  );
}
