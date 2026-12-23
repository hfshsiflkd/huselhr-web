"use client";

import { useOffline } from "next/offline";
import { OfflineCard } from "@/components/layout/Offline";
import { ErrorState } from "@/components/ui/ErrorState";
import { SkeletonItem } from "@/components/ui/Skeleton";

/** Самбарын хэсгийн ачаалах, алдааны төлөв. Сүлжээгүй үед TanStack Query хүсэлтээ хойшлуулдаг тул хоёулаа Sys-Offline. */
export function PanelLoading({ title }: { title: string }) {
  if (useOffline()) return <OfflineCard />;
  return (
    <>
      <h1 className="hr-sr">{title}</h1>
      <SkeletonItem />
      <SkeletonItem />
      <SkeletonItem />
    </>
  );
}

export function PanelError({ retry }: { retry?: () => void }) {
  if (useOffline()) return <OfflineCard />;
  return (
    <section className="hr-card">
      <ErrorState title="Мэдээлэл ачаалж чадсангүй" headingLevel={1} onRetry={retry} />
    </section>
  );
}
