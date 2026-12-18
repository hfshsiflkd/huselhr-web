// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import type { components } from "@/lib/api/schema";
import { call } from "@/mocks/__tests__/contract-helpers";
import { resetMockDb } from "@/mocks/db";
import { buildJobPostingJsonLd, employmentType, jobDescription, serializeJsonLd } from "./jobPosting";

type JobDetail = components["schemas"]["JobDetail"];

const SITE = "https://huselhr.test";
const getJob = async (id: string) => (await call<JobDetail>("GET", `/jobs/${id}`)).data;

beforeEach(() => {
  resetMockDb();
});

describe("JobPosting JSON-LD", () => {
  it("нээлттэй зар: заавал талбарууд, каноник URL, MNT цалин", async () => {
    const job = await getJob("1001");
    const ld = buildJobPostingJsonLd(job, SITE)!;
    expect(ld).toMatchObject({
      "@context": "https://schema.org",
      "@type": "JobPosting",
      title: job.title,
      datePosted: job.postedAt,
      validThrough: job.expiresAt,
      employmentType: "FULL_TIME",
      hiringOrganization: { "@type": "Organization", name: job.company.name },
      jobLocation: { address: { addressLocality: job.location.label, addressCountry: "MN" } },
      totalJobOpenings: job.headcount,
      url: `${SITE}/jobs/1001-${job.slug}`,
      baseSalary: {
        "@type": "MonetaryAmount",
        currency: "MNT",
        value: { "@type": "QuantitativeValue", unitText: "MONTH", minValue: job.salary.min, maxValue: job.salary.max },
      },
    });
    expect(String(ld.description)).toContain("Гүйцэтгэх үүрэг");
  });

  it("«Цалин тохиролцоно» бол baseSalary хасна", async () => {
    const job = await getJob("1001");
    const ld = buildJobPostingJsonLd({ ...job, salary: { ...job.salary, negotiable: true, min: null, max: null } }, SITE)!;
    expect(ld).not.toHaveProperty("baseSalary");
  });

  it("нэг утгатай, өдрийн цалин", async () => {
    const job = await getJob("1001");
    const ld = buildJobPostingJsonLd({ ...job, salary: { ...job.salary, period: "day", min: 90_000, max: null } }, SITE)!;
    expect(ld.baseSalary).toEqual({
      "@type": "MonetaryAmount",
      currency: "MNT",
      value: { "@type": "QuantitativeValue", unitText: "DAY", value: 90_000 },
    });
  });

  it("лого: http(s) хаяг, data: URI-г хасна", async () => {
    const job = await getJob("1001");
    const withLogo = (logoUrl: string | null) =>
      buildJobPostingJsonLd({ ...job, company: { ...job.company, logoUrl } }, SITE)!.hiringOrganization;
    expect(withLogo("/logos/a.png")).toMatchObject({ logo: `${SITE}/logos/a.png` });
    expect(withLogo("data:image/svg+xml,%3Csvg%3E")).not.toHaveProperty("logo");
    expect(withLogo(null)).not.toHaveProperty("logo");
  });

  it("хаагдсан, хугацаа дууссан, түр зогссон зард null", async () => {
    for (const id of ["1013", "1017", "1014"]) {
      expect(buildJobPostingJsonLd(await getJob(id), SITE)).toBeNull();
    }
  });

  it("employmentType ба тайлбар", async () => {
    expect(employmentType("part-time")).toBe("PART_TIME");
    expect(employmentType("daily")).toBe("PER_DIEM");
    expect(employmentType("unknown")).toBe("OTHER");
    const job = await getJob("1001");
    expect(jobDescription({ ...job, duties: [], requirements: [], benefits: [], bonus: null, salesChannel: null, products: [], serviceArea: null, workHours: null })).toBe("");
  });

  it("script-д аюулгүй сериалчлал", () => {
    expect(serializeJsonLd({ title: "</script><script>alert(1)</script>" })).not.toContain("</script>");
  });
});
