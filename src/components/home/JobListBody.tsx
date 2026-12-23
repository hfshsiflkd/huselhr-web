"use client";

import { useState, type ReactNode } from "react";
import { Save } from "@/components/dialogs/SaveFollow";
import { JobCard } from "@/components/ui/JobCard";
import { LoadMore } from "@/components/ui/LoadMore";
import { Pagination } from "@/components/ui/Pagination";
import { api, unwrap } from "@/lib/api/client";
import { jobFiltersHref, type JobFilters, type ListJobsQuery } from "@/lib/jobs/filters";
import { jobPath, toJobCardProps, type Job } from "@/lib/jobs/view";
import styles from "./home.module.css";

export interface JobListBodyProps {
  filters: JobFilters;
  /** Одоогийн хуудасгүй query (утасны «Цааш үзэх» дараагийн хуудсыг BFF-ээс авна). */
  query: ListJobsQuery;
  page: number;
  pageSize: number;
  total: number;
  /** Server-ээс ирсэн мөрийн тоо. */
  initialCount: number;
  /** Server-ийн JobCard-ууд. */
  children: ReactNode;
}

/**
 * Жагсаалт + хөл. Desktop, таблетад дугаартай хуудаслалт (холбоос: `?page=2`), утсанд «Цааш үзэх (N)»:
 * дараагийн хуудсыг BFF-ээс авч доор нь нэмнэ (URL хэвээр). CSS нь аль нэгийг харуулна (Pagination README).
 */
export function JobListBody({ filters, query, page, pageSize, total, initialCount, children }: JobListBodyProps) {
  const [extra, setExtra] = useState<Job[]>([]);
  const [loadedAt, setLoadedAt] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const shown = Math.min(total, (page - 1) * pageSize + initialCount + extra.length);

  async function loadMore() {
    setLoading(true);
    setError(false);
    try {
      const nextPage = page + Math.ceil(extra.length / pageSize) + 1;
      const data = await unwrap(api.GET("/jobs", { params: { query: { ...query, page: nextPage, pageSize } } }));
      setLoadedAt(Date.now());
      setExtra((current) => [...current, ...data.items]);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="hr-joblist">
        {children}
        {extra.map((job) => (
          <JobCard
            key={job.id}
            {...toJobCardProps(job, loadedAt)}
            applyHref={jobPath(job) + "?apply=1"}
            save={<Save id={job.id} />}
          />
        ))}
      </div>
      {total > 0 && (
        <div className={styles.listfoot}>
          <Pagination page={page} total={total} pageSize={pageSize} href={(target) => jobFiltersHref(filters, { page: target })}>
            <LoadMore shown={shown} total={total} loading={loading} error={error} onLoadMore={loadMore} />
          </Pagination>
        </div>
      )}
    </>
  );
}
