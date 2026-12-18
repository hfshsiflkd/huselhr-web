"use client";

import { createContext, useCallback, useContext, useMemo, useTransition, type ReactNode, type TransitionStartFunction } from "react";
import { useQueryStates } from "nuqs";
import {
  jobFilterParsers,
  normalizeJobFilters,
  withPageReset,
  type JobFilterPatch,
  type JobFilters,
} from "@/lib/jobs/filters";

interface PendingState {
  isPending: boolean;
  startTransition: TransitionStartFunction;
}

const PendingContext = createContext<PendingState | null>(null);

/**
 * Нүүрийн бүх шүүлтийн арлууд (хайлт, шуурхай шүүлт, багана, таб, эрэмбэ, chip) нэг transition хуваалцана:
 * URL солигдож server жагсаалт ирэх хүртэл жагсаалт `aria-busy` болно. Энэ provider URL уншдаггүй тул
 * статик shell-д байж болно (useSearchParams-ийг арал бүр Suspense дотор дуудна).
 */
export function JobFiltersProvider({ children }: { children: ReactNode }) {
  const [isPending, startTransition] = useTransition();
  const value = useMemo(() => ({ isPending, startTransition }), [isPending, startTransition]);
  return <PendingContext.Provider value={value}>{children}</PendingContext.Provider>;
}

export function useFiltersPending(): boolean {
  return useContext(PendingContext)?.isPending ?? false;
}

export interface JobFiltersApi {
  filters: JobFilters;
  /** Шүүлт өөрчлөхөд хуудсыг 1 болгоно (`page` өгөөгүй бол). */
  update: (patch: JobFilterPatch) => void;
  isPending: boolean;
}

/**
 * URL ↔ шүүлт (nuqs). `shallow: false`: Server Component дахин рендерлэж жагсаалтыг server-ээс авна.
 * Түүх: шүүлт бүр нэг алхам (`push`), буцах товч өмнөх шүүлт рүү.
 */
export function useJobFilters(): JobFiltersApi {
  const pending = useContext(PendingContext);
  const [raw, setRaw] = useQueryStates(jobFilterParsers, {
    shallow: false,
    scroll: false,
    history: "push",
    startTransition: pending?.startTransition,
  });
  const filters = useMemo(() => normalizeJobFilters(raw), [raw]);
  const update = useCallback(
    (patch: JobFilterPatch) => {
      void setRaw(withPageReset(patch));
    },
    [setRaw],
  );
  return { filters, update, isPending: pending?.isPending ?? false };
}
