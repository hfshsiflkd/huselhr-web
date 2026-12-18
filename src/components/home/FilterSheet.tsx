"use client";

import { useState, type ReactElement } from "react";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { useJobs } from "@/lib/api/queries/public";
import { countActiveFilters, toJobsQuery, type JobFilters } from "@/lib/jobs/filters";
import { FilterSections, type FilterDraft } from "./FilterSections";
import { useJobFilters } from "./JobFiltersContext";
import type { FilterOptions, JobFacets } from "./types";
import styles from "./home.module.css";

const EMPTY_DRAFT: FilterDraft = { prof: [], loc: [], lvl: [], type: [], quick: [], salaryMin: null, salaryMax: null };

function draftFrom(filters: JobFilters): FilterDraft {
  const { prof, loc, lvl, type, quick, salaryMin, salaryMax } = filters;
  return { prof, loc, lvl, type, quick, salaryMin, salaryMax };
}

export function sheetTitle(count: number): string {
  return count > 0 ? `Шүүлтүүр (${count})` : "Шүүлтүүр";
}

export interface FilterSheetProps {
  options: FilterOptions;
  /** Хүсэлт ирэхээс өмнөх тоо (одоогийн жагсаалтын facets). */
  facets: JobFacets;
  /** Нээх товч: «Шүүлтүүр (2)» (таблет, утас) эсвэл «Бүгд (7)» (утасны hero). */
  trigger: ReactElement;
}

/**
 * Dlg-Filters: таблет, утсанд шүүлтүүрийн Sheet. Сонголтыг түр хадгалж, «N зар харах» дарахад URL руу.
 * N ба сонголтын тоог BFF-ээс (`GET /jobs?pageSize=1`) шууд тооцно.
 */
export function FilterSheet({ options, facets, trigger }: FilterSheetProps) {
  const { filters, update } = useJobFilters();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<FilterDraft>(() => draftFrom(filters));

  const query = { ...toJobsQuery({ ...filters, ...draft, page: 1 }), pageSize: 1 };
  const preview = useJobs(query, { enabled: open, keepPrevious: true });
  const liveFacets = preview.data?.facets ?? facets;
  const total = preview.data?.total;

  function handleOpenChange(next: boolean) {
    if (next) setDraft(draftFrom(filters));
    setOpen(next);
  }

  function apply() {
    update({
      prof: draft.prof.length ? draft.prof : null,
      loc: draft.loc.length ? draft.loc : null,
      lvl: draft.lvl.length ? draft.lvl : null,
      type: draft.type.length ? draft.type : null,
      quick: draft.quick.length ? draft.quick : null,
      salaryMin: draft.salaryMin,
      salaryMax: draft.salaryMax,
    });
    setOpen(false);
  }

  return (
    <Sheet.Root open={open} onOpenChange={handleOpenChange}>
      <Sheet.Trigger asChild>{trigger}</Sheet.Trigger>
      <Sheet.Content title={sheetTitle(countActiveFilters(draft))}>
        <Sheet.Body>
          <div className={styles.sheetFilters}>
            <FilterSections
              options={options}
              facets={liveFacets}
              value={draft}
              includeQuick
              onListChange={(key, next) => setDraft((current) => ({ ...current, [key]: next }))}
              onSalaryChange={(salaryMin, salaryMax) => setDraft((current) => ({ ...current, salaryMin, salaryMax }))}
            />
          </div>
        </Sheet.Body>
        <Sheet.Footer>
          <Button variant="sec" onClick={() => setDraft(EMPTY_DRAFT)}>
            Цэвэрлэх
          </Button>
          <Button onClick={apply} aria-live="polite">
            {total === undefined ? "Зар харах" : `${total} зар харах`}
          </Button>
        </Sheet.Footer>
      </Sheet.Content>
    </Sheet.Root>
  );
}
