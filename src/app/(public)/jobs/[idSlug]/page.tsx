import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { JobDetailView } from "@/components/job/JobDetail";
import { getJob, getSimilarJobs, getSitemapEntries } from "@/lib/data/public";
import { buildJobPostingJsonLd, jobDescription, serializeJsonLd } from "@/lib/seo/jobPosting";
import { pageMetadata, siteUrl } from "@/lib/seo/site";
import { jobPath, needsCanonicalRedirect, parseIdSlug } from "@/lib/jobs/view";

/**
 * Хуудас бүхэлдээ статик. Build үед бэлдээгүй хаягийн (хаагдсан зар, буруу slug, байхгүй зар) эхний хүсэлт статик үр дүнг
 * хүлээнэ: жинхэнэ HTTP 308 (каноник slug), 404 статус. Үгүй бол хоосон shell 200-аар эхэлж, 404 нь «soft 404» болно.
 */
export const ensureStatic = "navigation";
export const instant = false;

/**
 * Нээлттэй зарууд build үед статик HTML болно. Бусад (хаагдсан, түр зогссон, буруу slug) эхний хүсэлтээр
 * render хийгдэж хадгалагдана (Cache Components + generateStaticParams). Жагсаалт хоосон бол build-ийн
 * шаардлагаар нэг жишээ утга өгнө (404 болно).
 */
export async function generateStaticParams(): Promise<{ idSlug: string }[]> {
  try {
    const { jobs } = await getSitemapEntries();
    if (jobs.length > 0) return jobs.map((job) => ({ idSlug: `${job.id}-${job.slug}` }));
  } catch {
    // API ажиллахгүй бол бүх зар эхний хүсэлтээр render хийгдэнэ.
  }
  return [{ idSlug: "0" }];
}

async function loadJob(segment: string) {
  const parsed = parseIdSlug(segment);
  if (!parsed) notFound();
  const job = await getJob(parsed.id);
  if (!job) notFound();
  return { parsed, job };
}

export async function generateMetadata({ params }: PageProps<"/jobs/[idSlug]">): Promise<Metadata> {
  const { idSlug } = await params;
  const parsed = parseIdSlug(idSlug);
  const job = parsed ? await getJob(parsed.id) : null;
  if (!job) return { title: "Зар олдсонгүй", robots: { index: false } };
  const description = jobDescription(job).slice(0, 160);
  return {
    ...pageMetadata({ title: `${job.title} · ${job.company.name}`, description, path: jobPath(job) }),
    // Хаагдсан, түр зогссон зарыг хайлтаас хасна (холбоосоор орвол харагдана).
    robots: job.status === "open" ? undefined : { index: false, follow: true },
  };
}

/** Зарын дэлгэрэнгүй (Pub-Job). Slug буруу бол каноник хаяг руу 308. */
export default async function JobPage({ params }: PageProps<"/jobs/[idSlug]">) {
  const { idSlug } = await params;
  const { parsed, job } = await loadJob(idSlug);
  if (needsCanonicalRedirect(parsed, job)) permanentRedirect(jobPath(job));

  const similar = await getSimilarJobs(job.id);
  const jsonLd = buildJobPostingJsonLd(job, siteUrl());

  return (
    <>
      {jsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      )}
      <JobDetailView job={job} similar={similar} now={job.fetchedAt} />
    </>
  );
}
