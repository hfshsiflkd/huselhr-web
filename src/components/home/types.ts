import type { components } from "@/lib/api/schema";

type Taxonomies = components["schemas"]["Taxonomies"];
export type TaxonomyItem = components["schemas"]["TaxonomyItem"];
export type JobFacets = components["schemas"]["JobFacets"];
export type FacetCount = components["schemas"]["FacetCount"];

/** Client арлуудад дамжуулах ангиллын хэсэг (бүх taxonomies биш: bundle, RSC payload бага). */
export type FilterOptions = Pick<
  Taxonomies,
  "professions" | "locations" | "levels" | "schedules" | "quickFilters" | "jobTabs" | "jobSorts"
>;

export function pickFilterOptions(taxonomies: Taxonomies): FilterOptions {
  return {
    professions: taxonomies.professions,
    locations: taxonomies.locations,
    levels: taxonomies.levels,
    schedules: taxonomies.schedules,
    quickFilters: taxonomies.quickFilters,
    jobTabs: taxonomies.jobTabs,
    jobSorts: taxonomies.jobSorts,
  };
}

export function facetCount(list: readonly FacetCount[] | undefined, id: string): number {
  return list?.find((entry) => entry.id === id)?.count ?? 0;
}

export function labelOf(list: readonly TaxonomyItem[], id: string): string {
  return list.find((item) => item.id === id)?.label ?? id;
}
