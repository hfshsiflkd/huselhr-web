"use client";
import dynamic from "next/dynamic";
import { useParams } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/components/auth/context";
import { SkeletonItem } from "@/components/ui/Skeleton";
import { useEmployerJob } from "@/lib/api/queries/employer";
import type { EmployerJobDetail } from "@/lib/api/schema";
import { parseIdSlug } from "@/lib/jobs/view";
import { SITE_NAME } from "@/lib/seo/site";
import styles from "./job.module.css";

const JobDetailView = dynamic(() => import("./JobDetail").then((module) => module.JobDetailView));

/**
 * State-Job-Pending: нийтийн хуудас 404 болоход ажил олгогч өөрийн зараа харна. Өөр байгууллагын зар (403), байхгүй зар,
 * ноорог бол `children` (404) хэвээр.
 */
export function OwnJob({ children }: { children: ReactNode }) {
  const { idSlug } = useParams<{ idSlug?: string }>();
  const employer = useAuth()?.user?.role === "employer";
  const id = parseIdSlug(idSlug ?? "")?.id ?? null;
  const { data, isLoading, dataUpdatedAt } = useEmployerJob(employer ? id : null);
  const job = data && data.status !== "draft" ? (data as EmployerJobDetail) : null;
  const title = job?.title;
  useEffect(() => {
    if (title) document.title = `${title} · ${SITE_NAME}`;
  }, [title]);
  if (job) return <JobDetailView job={job} similar={[]} now={dataUpdatedAt} />;
  if (isLoading)
    return (
      <div className={styles.page} aria-busy="true">
        <h1 className="hr-sr">Зар ачаалж байна</h1>
        <SkeletonItem />
      </div>
    );
  return children;
}
