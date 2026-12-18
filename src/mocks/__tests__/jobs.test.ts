// @vitest-environment node
/** Зарын жагсаалт: шүүлт, эрэмбэ, хуудаслалт (pageSize 8), facet. */
import { beforeEach, describe, expect, it } from "vitest";
import type { JobListPage } from "@/lib/api/schema";
import { resetMockDb } from "../db";
import { call } from "./contract-helpers";

const list = async (query = "") => (await call<JobListPage>("GET", `/jobs${query}`)).data;

beforeEach(() => {
  resetMockDb();
});

describe("GET /jobs", () => {
  it("анхдагч: 8 зар, нээлттэйг л харуулна, шинэ нь эхэндээ", async () => {
    const page = await list("?page=1");
    expect(page).toMatchObject({ page: 1, pageSize: 8, total: 18 });
    expect(page.items).toHaveLength(8);
    expect(page.items.every((job) => job.status === "open")).toBe(true);
    const posted = page.items.map((job) => job.postedAt!);
    expect([...posted].sort().reverse()).toEqual(posted);
    expect(page.stats).toEqual({ openJobs: 18, companies: 7 });
  });

  it("хуудаслалт: Нүүр «1–8 / 18 зар», 3-р хуудас үлдсэн 2, хэтэрсэн хуудас хоосон", async () => {
    const first = await list("?page=1");
    const second = await list("?page=2");
    const third = await list("?page=3");
    expect(second.items).toHaveLength(8);
    expect(third.items).toHaveLength(2);
    expect(new Set([...first.items, ...second.items, ...third.items].map((job) => job.id)).size).toBe(18);
    expect((await list("?page=4")).items).toEqual([]);
    expect((await list("?pageSize=20")).items).toHaveLength(18);
  });

  it("байршил, мэргэжил, шуурхай шүүлт (олон утга)", async () => {
    expect((await list("?location=songinokhairkhan")).items.map((job) => job.title)).toEqual(["Түгээлтийн жолооч", "Түгээлтийн туслах", "Худалдааны төлөөлөгч /гэр хороолол/"]);
    expect((await list("?location=bayanzurkh&location=khan-uul")).total).toBe(7);
    expect((await list("?profession=sales-rep")).total).toBe(5);
    const quick = await list("?quick=no-experience&quick=no-car");
    expect(quick.total).toBe(7);
  });

  it("цалин: тохиролцоно-г includeNegotiable-аар, өдрийн цалинг сард шилжүүлж харьцуулна", async () => {
    expect((await list("?salaryMin=3000000")).items.map((job) => job.title)).toEqual(
      expect.arrayContaining(["Худалдааны төлөөлөгч /жижиглэн/", "Худалдааны төлөөлөгч /сүлжээ/", "Борлуулалтын супервайзер"]),
    );
    const strict = await list("?salaryMin=3000000&includeNegotiable=false");
    expect(strict.items.some((job) => job.salary.negotiable)).toBe(false);
    expect(strict.total).toBe(4);
    expect((await list("?salaryMin=1900000&schedule=daily")).items.map((job) => job.salary.period)).toEqual(["day"]);
  });

  it("таб ба эрэмбэ", async () => {
    expect((await list("?tab=daily")).items.every((job) => job.schedule.id === "daily")).toBe(true);
    expect((await list("?tab=new")).total).toBe(4);
    expect((await list("?tab=internship")).total).toBe(0);
    const bySalary = await list("?sort=salary&pageSize=3");
    expect(bySalary.items[0].title).toBe("Худалдааны төлөөлөгч /сүлжээ/");
  });

  it("түлхүүр үгээр хайна", async () => {
    expect((await list("?q=мерчиндайзер")).items.map((job) => job.title)).toEqual(["Мерчиндайзер"]);
    expect((await list("?q=байхгүйүг")).total).toBe(0);
  });

  it("facet: тухайн хэмжээсийг өөрийн шүүлтгүйгээр тоолно", async () => {
    const page = await list("?location=bayangol");
    expect(page.total).toBe(3);
    expect(page.facets.locations.find((f) => f.id === "bayanzurkh")?.count).toBe(3);
    expect(page.facets.locations.find((f) => f.id === "baganuur")?.count).toBe(0);
    expect(page.facets.professions.find((f) => f.id === "merchandiser")?.count).toBe(1);
    expect(page.facets.tabs.find((f) => f.id === "all")?.count).toBe(3);
  });

  it("буруу параметрт монгол fields-тэй 400", async () => {
    const response = await call("GET", "/jobs?page=0&salaryMin=-1&sort=old&tab=x");
    expect(response.status).toBe(400);
    expect(response.data).toMatchObject({
      code: "VALIDATION_FAILED",
      fields: { page: expect.any(String), salaryMin: expect.any(String), sort: "Сонголт буруу байна.", tab: "Сонголт буруу байна." },
    });
  });
});
