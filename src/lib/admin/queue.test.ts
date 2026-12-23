// @vitest-environment node
import { describe, expect, it } from "vitest";
import type { AdminQueueItem } from "@/lib/api/schema";
import { queueCaption, queueHref, queueStatus, queueTitle } from "./queue";

const item = (over: Partial<AdminQueueItem>) => ({ id: "q", targetId: "t1", title: "Промоутер", status: "pending", count: null, ...over }) as AdminQueueItem;

describe("админы дараалал", () => {
  it("төрлөөр гарчиг, тайлбар, төлөв гаргана", () => {
    const job = item({ type: "job_review", code: "ЗХ-[КОД]" });
    expect([queueTitle(job), queueCaption(job), queueStatus(job).label]).toEqual(["Промоутер", "Зар хянах · ЗХ-[КОД]", "Хянагдаж байна"]);
    const report = item({ type: "report", status: "new", count: 2, report: { reason: "payment_demand", lastReportedAt: "2026-12-17T09:20:00+08:00" } });
    expect([queueTitle(report), queueCaption(report), queueStatus(report)]).toEqual([
      "«Промоутер» зарт төлбөр шаардсан",
      "Сэжигтэй зарын мэдээлэл · 2 удаа",
      { tone: "bad", label: "Шинэ" },
    ]);
    expect(queueCaption(item({ type: "message", status: "unanswered", requesterType: "employer" }))).toBe("Мессеж · Ажил олгогч");
  });

  it("хаягт зөвхөн id, төлөв орно", () => {
    expect(queueHref(item({ type: "org_verification", title: "[БАЙГУУЛЛАГЫН НЭР]", subtitle: "Регистр [РЕГИСТР]" }))).toBe("/admin/orgs?id=t1");
    expect(queueHref(item({ type: "org_verification", status: "verified" }))).toBe("/admin/orgs?status=verified&id=t1");
    expect(queueHref(item({ type: "message", status: "resolved" }))).toBe("/admin/messages?filter=all&id=t1");
    expect(queueHref(item({ type: "job_review", status: "rejected" }))).toBe("/admin/jobs?id=t1");
  });
});
