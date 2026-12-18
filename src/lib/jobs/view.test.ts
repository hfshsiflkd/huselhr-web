// @vitest-environment node
import { describe, expect, it } from "vitest";
import { jobAvailability, jobMeta, jobPath, needsCanonicalRedirect, parseIdSlug, workDaysLabel } from "./view";

describe("parseIdSlug", () => {
  it("id-slug хэлбэрийг задлана", () => {
    expect(parseIdSlug("1001-hudaldaany-tuluulugch-jijiglen")).toEqual({ id: "1001", slug: "hudaldaany-tuluulugch-jijiglen" });
  });

  it("slug-гүй, хоосон slug", () => {
    expect(parseIdSlug("1001")).toEqual({ id: "1001", slug: "" });
    expect(parseIdSlug("1001-")).toEqual({ id: "1001", slug: "" });
  });

  it("URL кодлосон кирилл slug", () => {
    expect(parseIdSlug(encodeURIComponent("1001-зар"))).toEqual({ id: "1001", slug: "зар" });
  });

  it("буруу хэлбэр бол null", () => {
    expect(parseIdSlug("")).toBeNull();
    expect(parseIdSlug("-slug")).toBeNull();
    expect(parseIdSlug("../etc")).toBeNull();
    expect(parseIdSlug("%E0%A4%A")).toBeNull();
    expect(parseIdSlug(`${"1".repeat(33)}-x`)).toBeNull();
  });

  it("slug зөрвөл каноник руу чиглүүлнэ", () => {
    const job = { id: "1001", slug: "hudaldaany-tuluulugch-jijiglen" };
    expect(jobPath(job)).toBe("/jobs/1001-hudaldaany-tuluulugch-jijiglen");
    expect(needsCanonicalRedirect(parseIdSlug("1001")!, job)).toBe(true);
    expect(needsCanonicalRedirect(parseIdSlug("1001-old-slug")!, job)).toBe(true);
    expect(needsCanonicalRedirect(parseIdSlug(jobPath(job).slice(6))!, job)).toBe(false);
  });
});

describe("зарын төлөв, мета", () => {
  it("хаагдсан шалтгаанаар ялгана", () => {
    expect(jobAvailability({ status: "open", closeReason: null })).toBe("open");
    expect(jobAvailability({ status: "closed", closeReason: "hired" })).toBe("closed");
    expect(jobAvailability({ status: "closed", closeReason: "expired" })).toBe("expired");
    expect(jobAvailability({ status: "paused", closeReason: null })).toBe("paused");
  });

  it("«7 хоногт 5 өдөр», ээлжийн хуваарь хэвээр", () => {
    expect(workDaysLabel("5 өдөр")).toBe("7 хоногт 5 өдөр");
    expect(workDaysLabel("Ээлжийн хуваариар")).toBe("Ээлжийн хуваариар");
    const item = (label: string) => ({ id: label, label });
    expect(
      jobMeta({ location: item("Баянзүрх дүүрэг"), workDays: item("6 өдөр"), workMode: item("Гадуур"), schedule: item("Бүтэн цагийн") }),
    ).toEqual(["Баянзүрх дүүрэг", "7 хоногт 6 өдөр", "Гадуур", "Бүтэн цагийн"]);
  });
});
