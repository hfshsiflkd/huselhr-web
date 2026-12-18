"use client";

import type { ReactNode } from "react";
import * as RadixTabs from "@radix-ui/react-tabs";
import { cx } from "@/lib/cx";
import { JOB_TABS, type JobTab } from "@/lib/jobs/filters";
import { useFiltersPending, useJobFilters } from "./JobFiltersContext";
import { facetCount, type FacetCount, type TaxonomyItem } from "./types";
import styles from "./home.module.css";

/** «Шинээр нэмэгдсэн» → утсанд «Шинэ» (Pub-Home-M). */
const SHORT_LABEL: Partial<Record<JobTab, string>> = { new: "Шинэ" };

function isJobTab(value: string): value is JobTab {
  return (JOB_TABS as readonly string[]).includes(value);
}

export interface JobTabsProps {
  tabs: readonly TaxonomyItem[];
  counts: readonly FacetCount[];
  /** Жагсаалтын агуулга (server): сонгосон табын самбар. */
  children: ReactNode;
}

/**
 * Зарын төрлийн таб (Radix Tabs: ←→ Home End). Таб солиход URL (`tab`) өөрчлөгдөж server жагсаалт ирнэ.
 * Тоо 0 бол desktop, таблетад идэвхгүй, утсанд нуугдана (сонгосон таб үргэлж харагдана).
 */
export function JobTabs({ tabs, counts, children }: JobTabsProps) {
  const { filters, update } = useJobFilters();
  const pending = useFiltersPending();
  const current = filters.tab;

  return (
    <RadixTabs.Root
      value={current}
      activationMode="manual"
      onValueChange={(value) => {
        if (isJobTab(value)) update({ tab: value === "all" ? null : value });
      }}
    >
      <RadixTabs.List aria-label="Зарын төрөл" className={cx("hr-tabs", styles.tabs)}>
        {tabs.map((tab) => {
          const count = facetCount(counts, tab.id);
          const empty = count === 0 && tab.id !== current;
          const short = isJobTab(tab.id) ? SHORT_LABEL[tab.id] : undefined;
          return (
            <RadixTabs.Trigger
              key={tab.id}
              value={tab.id}
              disabled={empty}
              className={cx("hr-tab", empty && styles.hideMobile)}
            >
              {short ? (
                <>
                  <span className={styles.hideMobile}>{tab.label}</span>
                  <span className={styles.onlyMobile}>{short}</span>
                </>
              ) : (
                tab.label
              )}{" "}
              <span className="hr-tab__count">{count}</span>
            </RadixTabs.Trigger>
          );
        })}
      </RadixTabs.List>
      <RadixTabs.Content value={current} className={styles.panel} aria-busy={pending || undefined} tabIndex={-1}>
        {children}
      </RadixTabs.Content>
    </RadixTabs.Root>
  );
}

/** Ачаалж буй, алдааны үеийн таб (сонгох боломжгүй, тоо нь шүүлтгүй үеийнх). */
export function StaticJobTabs({ tabs, counts, children }: JobTabsProps) {
  return (
    <div>
      <div role="tablist" aria-label="Зарын төрөл" className={cx("hr-tabs", styles.tabs)}>
        {tabs.map((tab, index) => {
          const count = facetCount(counts, tab.id);
          const short = isJobTab(tab.id) ? SHORT_LABEL[tab.id] : undefined;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              className={cx("hr-tab", count === 0 && styles.hideMobile)}
              aria-selected={index === 0}
              disabled
            >
              {short ? (
                <>
                  <span className={styles.hideMobile}>{tab.label}</span>
                  <span className={styles.onlyMobile}>{short}</span>
                </>
              ) : (
                tab.label
              )}{" "}
              <span className="hr-tab__count">{count}</span>
            </button>
          );
        })}
      </div>
      <div className={styles.panel}>{children}</div>
    </div>
  );
}
