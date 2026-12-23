import {RegisterButton,AlertPrimaryButton} from "@/components/dialogs/Actions";
import {Save,Follow} from "@/components/dialogs/SaveFollow";
import Link from "next/link";
import type { ReactNode } from "react";
import { Award, Plus, SearchX } from "lucide-react";
import { OfflineFallback } from "@/components/layout/Offline";
import { ButtonLink } from "@/components/ui/Button";
import { CompanyCard } from "@/components/ui/CompanyCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Icon } from "@/components/ui/Icon";
import { JobCard } from "@/components/ui/JobCard";
import { Notice } from "@/components/ui/Notice";
import { SkeletonJobList } from "@/components/ui/Skeleton";
import { association } from "@/config/site";
import { postJobHref } from "@/config/nav";
import { cx } from "@/lib/cx";
import {
  getFeaturedCompanies,
  getJobList,
  getJobOverview,
  getTaxonomies,
  type JobListPage,
  type MockFlags,
  type WithTime,
} from "@/lib/data/public";
import { loadJobFilters, normalizeJobFilters, toJobsQuery, type JobFilters } from "@/lib/jobs/filters";
import { companyPath, jobPath, toJobCardProps } from "@/lib/jobs/view";
import { FilterAside, FilterAsideFallback } from "./FilterAside";
import { HeroControls } from "./HeroSearch";
import { JobListBody } from "./JobListBody";
import { JobTabs, StaticJobTabs } from "./JobTabs";
import { ClearFiltersButton, ListTools, SelectedChips, StaticListTools } from "./ListTools";
import { RetryButton } from "./RetryButton";
import { pickFilterOptions, type FilterOptions, type JobFacets } from "./types";
import styles from "./home.module.css";

type SearchParams = Record<string, string | string[] | undefined>;

/** «18 нээлттэй ажлын байр · 7 байгууллага» (шүүлтээс үл хамаарна). */
export async function HomeBand() {
  const [taxonomies, overview] = await Promise.all([getTaxonomies(), getJobOverview()]);
  const options = pickFilterOptions(taxonomies);
  return (
    <section className={cx(styles.band, "hr-on-dark")}>
      <div className={cx(styles.wrap, styles.bandWrap)}>
        <h1 className={cx("page-title", styles.bandTitle)}>Борлуулалт, түгээлтийн ажлын зар</h1>
        <p className={cx("body-lg", styles.sub)}>
          {overview.stats.openJobs} нээлттэй ажлын байр · {overview.stats.companies} байгууллага
        </p>
        <HeroControls options={options} facets={overview.facets} />
      </div>
    </section>
  );
}

function ListHead({ title, tools }: { title: string; tools: ReactNode }) {
  return (
    <div className={styles.listhead}>
      {/* Шүүлт transition-оор солигдож энэ элемент үлддэг тул шинэ тоог дэлгэц уншигч уншина. */}
      <h2 className="section-title" id="job-list-title" aria-live="polite" aria-atomic="true">
        {title}
      </h2>
      {tools}
    </div>
  );
}

function Supline() {
  return (
    <div className={styles.supline}>
      <Icon icon={Award} />
      <span>«Дэмжигч» тэмдэгтэй байгууллагууд Холбоог дэмждэг.</span>
      <a href={association.url} target="_blank" rel="noopener noreferrer">
        Дэмжигч болох<span className="hr-sr"> (шинэ цонхонд нээгдэнэ)</span>
      </a>
    </div>
  );
}


function JobListCard({ data, filters, options }: { data: WithTime<JobListPage>; filters: JobFilters; options: FilterOptions }) {
  const empty = data.total === 0;
  const { page: _page, ...queryWithoutPage } = toJobsQuery(filters);
  return (
    <section className={cx("hr-card", styles.listCard)} aria-labelledby="job-list-title">
      <JobTabs tabs={options.jobTabs} counts={data.facets.tabs}>
        <ListHead title={`${data.total} ажлын зар`} tools={<ListTools options={options} facets={data.facets} />} />
        <SelectedChips options={options} showOnMobile={empty} />
        {empty ? (
          <EmptyState
            icon={SearchX}
            title="Таны шүүлтэд тохирох зар одоогоор алга"
            text="Шүүлтээ өөрчилж үзээрэй, эсвэл шинэ зар гармагц мэдэгдэл аваарай."
          >
            <ClearFiltersButton />
            <AlertPrimaryButton />
          </EmptyState>
        ) : (
          <>
            <Supline />
            <JobListBody
              key={JSON.stringify(queryWithoutPage) + data.page}
              filters={filters}
              query={queryWithoutPage}
              page={data.page}
              pageSize={data.pageSize}
              total={data.total}
              initialCount={data.items.length}
            >
              {data.items.map((job) => (
                <JobCard
                  key={job.id}
                  {...toJobCardProps(job, data.fetchedAt)}
                  applyHref={jobPath(job)+"?apply=1"}
                  save={<Save id={job.id} />}
                />
              ))}
            </JobListBody>
          </>
        )}
      </JobTabs>
    </section>
  );
}

/** State-Home-Error: шүүлтүүрийн тоо шүүлтгүй, жагсаалтын оронд алдаа + «Дахин оролдох». */
function ListErrorCard({ options, facets }: { options: FilterOptions; facets: JobFacets }) {
  return (
    <section className={cx("hr-card", styles.listCard)} aria-labelledby="job-list-title">
      <StaticJobTabs tabs={options.jobTabs} counts={facets.tabs}>
        <ListHead title="Ажлын зар" tools={<StaticListTools options={options} />} />
        <ErrorState title="Зар ачаалж чадсангүй" text="Интернэт холболтоо шалгаад дахин оролдоно уу." alert>
          <RetryButton />
        </ErrorState>
      </StaticJobTabs>
    </section>
  );
}

/** State-Home-Loading: «Зар ачаалж байна…», 4 skeleton мөр. */
export function ListLoadingCard({ options, facets }: { options: FilterOptions; facets: JobFacets }) {
  return (
    <section className={cx("hr-card", styles.listCard)} aria-labelledby="job-list-title">
      <StaticJobTabs tabs={options.jobTabs} counts={facets.tabs}>
        <ListHead title="Зар ачаалж байна…" tools={<StaticListTools options={options} />} />
        <SkeletonJobList count={4} label="Зар ачаалж байна" />
      </StaticJobTabs>
    </section>
  );
}

/** Development: `?mockError=1`, `?mockEmpty=1` (src/lib/data/public.ts). */
function mockFlags(raw: SearchParams): MockFlags | undefined {
  if (process.env.NODE_ENV !== "development") return undefined;
  return { mockError: raw.mockError === "1", mockEmpty: raw.mockEmpty === "1" };
}

/** Шүүлтээс хамаарах өгөгдөл: URL-аас уншаад кэштэй `getJobList`-ийг дуудна. Хуудас хэтэрвэл сүүлийн хуудас. */
export async function loadHomeResults(raw: SearchParams) {
  const filters = normalizeJobFilters(loadJobFilters(raw));
  const flags = mockFlags(raw);
  const load = async (current: JobFilters) => ({ filters: current, data: await getJobList(toJobsQuery(current), flags) });
  const lastPage = async (first: Awaited<ReturnType<typeof load>>) => {
    const { items, total, pageSize } = first.data;
    const page = Math.max(1, Math.ceil(total / pageSize));
    return items.length === 0 && total > 0 && filters.page > page ? load({ ...filters, page }) : first;
  };
  const [taxonomies, overview, list] = await Promise.all([
    getTaxonomies(),
    getJobOverview(),
    load(filters)
      .then(lastPage)
      .catch(() => null),
  ]);
  return { options: pickFilterOptions(taxonomies), overview, list };
}

/** Шүүлтүүрийн багана + жагсаалт. */
export async function HomeResults({ results }: { results: ReturnType<typeof loadHomeResults> }) {
  const { options, overview, list } = await results;
  if (!list) {
    return (
      <>
        <FilterAside options={options} facets={overview.facets} />
        <ListErrorCard options={options} facets={overview.facets} />
      </>
    );
  }
  const { data, filters } = list;
  return (
    <>
      <FilterAside options={options} facets={data.facets} />
      <JobListCard data={data} filters={filters} options={options} />
    </>
  );
}

/** State-Home-Loading (сервер хугацаандаа амжаагүй үед): шүүлтгүй тоотой багана + skeleton жагсаалт. */
export async function HomeResultsFallback() {
  const [taxonomies, overview] = await Promise.all([getTaxonomies(), getJobOverview()]);
  const options = pickFilterOptions(taxonomies);
  return (
    <>
      <FilterAsideFallback options={options} facets={overview.facets} />
      <OfflineFallback section>
        <ListLoadingCard options={options} facets={overview.facets} />
      </OfflineFallback>
    </>
  );
}

/**
 * Баруун багана: товч бүртгэл, онцлох ажил олгогч, «Ажил олгогч уу?», төлбөрийн сануулга.
 */
export async function HomeRail() {
  const featured = await getFeaturedCompanies();
  return (
    <aside className={styles.rail} aria-label="Нэмэлт мэдээлэл">
      <section className={cx("hr-card", styles.railPad)}>
        <h2 className="card-title">Анкет бөглөх зав алга байна уу?</h2>
        <p className={cx("small", styles.railText)}>
          Товч бүртгүүлбэл ажил олгогч горилогчийн сангаас таныг олж холбогдоно.
        </p>
        <div className={styles.railAction}>
          <RegisterButton/>
        </div>
        <Link className={cx("hr-link small", styles.railLink)} href="/me/anket">
          Бүрэн анкет бөглөх
        </Link>
      </section>
      {featured.length > 0 && (
        <section className={cx("hr-card", styles.railCompanies)}>
          <div className={styles.railHead}>
            <h2 className="card-title">Онцлох ажил олгогч</h2>
            <p className="caption">Холбооны дэмжигч байгууллагууд</p>
          </div>
          {featured.slice(0, 3).map((company) => (
            <CompanyCard
              key={company.id}
              variant="rail"
              name={company.name}
              href={companyPath(company)}
              logoSrc={company.logoUrl ?? undefined}
              openJobs={company.openJobsCount}
              supporterSince={company.supporterSince ?? undefined}
              action={<Follow id={company.id}/>}
            />
          ))}
        </section>
      )}
      <section className={cx("hr-card", styles.railPad)}>
        <h2 className="card-title">Ажил олгогч уу?</h2>
        <p className={cx("small", styles.railText)}>
          Зараа оруулж, борлуулалт, түгээлтийн мэргэшсэн горилогчдоос сонгоорой. Нээлтийн хугацаанд үнэгүй.
        </p>
        <div className={styles.railAction}>
          <ButtonLink href={postJobHref} variant="sec" block icon={Plus}>
            Зар оруулах
          </ButtonLink>
        </div>
      </section>
      <Notice title="Ажил горилогчоос төлбөр авахгүй" iconSize={20}>
        Ажилд орохын тулд танаас хэн ч сургалт, хувцас, бүртгэлийн төлбөр шаардах ёсгүй. Банкны мэдээлэл, нэг удаагийн
        кодоо хэнд ч бүү хэл.
      </Notice>
    </aside>
  );
}
