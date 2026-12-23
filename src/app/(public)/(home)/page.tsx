import type { Metadata } from "next";
import { HomeBand, HomeRail, HomeResults, HomeResultsFallback, loadHomeResults } from "@/components/home/HomeSections";
import { JobFiltersProvider } from "@/components/home/JobFiltersContext";
import { ResultsBoundary } from "@/components/home/ResultsBoundary";
import styles from "@/components/home/home.module.css";
import { withinBudget } from "@/lib/api/budget";
import { cx } from "@/lib/cx";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Борлуулалт, түгээлтийн ажлын зар",
  description:
    "Худалдааны төлөөлөгч, борлуулалтын ажилтан, түгээлт, мерчиндайзер зэрэг борлуулалт, түгээлтийн ажлын зар. Ажил горилогчоос төлбөр авахгүй.",
  path: "/",
});

/** Хүрээ, зарын жагсаалт нэг дор: Suspense солилтгүй (D-018). */
export const instant = false;

/** Нүүр (Pub-Home). Өгөгдөл бүгд кэштэй. Шүүлтийг URL-аас уншина. */
export default async function HomePage({ searchParams }: PageProps<"/">) {
  const results = loadHomeResults(await searchParams);
  const ready = await withinBudget(results);
  return (
    <JobFiltersProvider>
      <HomeBand />
      <div className={cx(styles.wrap, styles.home)}>
        <ResultsBoundary fallback={ready ? null : <HomeResultsFallback />}>
          <HomeResults results={results} />
        </ResultsBoundary>
        <HomeRail />
      </div>
    </JobFiltersProvider>
  );
}
