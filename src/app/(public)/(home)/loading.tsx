import { HomeBand, HomeRail, HomeResultsFallback } from "@/components/home/HomeSections";
import { JobFiltersProvider } from "@/components/home/JobFiltersContext";
import { OfflineFallback } from "@/components/layout/Offline";
import styles from "@/components/home/home.module.css";
import { cx } from "@/lib/cx";

/**
 * State-Home-Loading: hero ба шүүлтүүр (шүүлтгүй тоо) харагдаж, жагсаалт skeleton.
 * Нүүр рүү шилжих үед (prefetch ирэхээс өмнө) гарна. Хуудас доторх Suspense ижил fallback-тай.
 */
export default function HomeLoading() {
  return (
    <OfflineFallback>
      <JobFiltersProvider>
        <HomeBand />
        <div className={cx(styles.wrap, styles.home)}>
          <HomeResultsFallback />
          <HomeRail />
        </div>
      </JobFiltersProvider>
    </OfflineFallback>
  );
}
