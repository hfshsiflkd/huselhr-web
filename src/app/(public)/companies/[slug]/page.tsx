import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CompanyDetailView } from "@/components/job/CompanyDetail";
import { getCompany, getSitemapEntries } from "@/lib/data/public";
import { pageMetadata } from "@/lib/seo/site";
import { companyPath } from "@/lib/jobs/view";

/** Бүхэлдээ статик: бэлдээгүй хаягийн эхний хүсэлт үр дүнг хүлээж жинхэнэ 404 статус авна (jobs/[idSlug]-тэй адил). */
export const ensureStatic = "navigation";
export const instant = false;

/** Нээлттэй зартай байгууллагууд build үед статик. Бусад нь эхний хүсэлтээр (Cache Components). */
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  try {
    const { companies } = await getSitemapEntries();
    if (companies.length > 0) return companies.map((company) => ({ slug: company.slug }));
  } catch {
    // API ажиллахгүй бол эхний хүсэлтээр render хийгдэнэ.
  }
  return [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/companies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const company = await getCompany(slug);
  if (!company) return { title: "Байгууллага олдсонгүй", robots: { index: false } };
  const lead = company.industry ? `${company.industry.label}. ` : "";
  return pageMetadata({
    title: company.name,
    description: `${lead}${company.name}-ийн ${company.openJobsCount} нээлттэй ажлын байр.`,
    path: companyPath(company),
  });
}

/** Байгууллагын хуудас (Pub-Company). */
export default async function CompanyPage({ params }: PageProps<"/companies/[slug]">) {
  const { slug } = await params;
  const company = await getCompany(slug);
  if (!company) notFound();
  return <CompanyDetailView company={company} />;
}
