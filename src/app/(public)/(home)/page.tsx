import type { Metadata } from "next";
import { Suspense } from "react";
import { HomeBand, HomeRail, HomeResults, HomeResultsFallback } from "@/components/home/HomeSections";
import { JobFiltersProvider } from "@/components/home/JobFiltersContext";
import styles from "@/components/home/home.module.css";
import { cx } from "@/lib/cx";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Борлуулалт, түгээлтийн ажлын зар",
  description:
    "Худалдааны төлөөлөгч, борлуулалтын ажилтан, түгээлт, мерчиндайзер зэрэг борлуулалт, түгээлтийн ажлын зар. Ажил горилогчоос төлбөр авахгүй.",
  path: "/",
});

/**
 * Нүүр (Pub-Home). Статик shell: hero (тоо, ангилал кэштэй), баруун багана. Шүүлтээс хамаарах хэсэг
 * (шүүлтүүр, жагсаалт) Suspense дотор URL-аас уншина (Cache Components).
 */
export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <JobFiltersProvider>
      <HomeBand />
      <div className={cx(styles.wrap, styles.home)}>
        <Suspense fallback={<HomeResultsFallback />}>
          <HomeResults searchParams={searchParams} />
        </Suspense>
        <HomeRail />
      </div>
    </JobFiltersProvider>
  );
}
