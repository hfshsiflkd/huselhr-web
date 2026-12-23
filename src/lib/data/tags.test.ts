// @vitest-environment node
import { describe, expect, it } from "vitest";
import { matchOperation } from "@/lib/api/groups";
import { staleTags } from "./tags";

const tags = (method: string, path: string) => {
  const match = matchOperation(method, path);
  if (!match) throw new Error(`${method} ${path} олдсонгүй`);
  return staleTags(match);
};

describe("staleTags", () => {
  it("зар өөрчлөгдвөл тухайн зар, жагсаалт, байгууллага шинэчлэгдэнэ", () => {
    expect(tags("PATCH", "/employer/jobs/1001/status")).toEqual(["jobs", "companies", "job:1001"]);
    expect(tags("PUT", "/employer/jobs/1001")).toContain("job:1001");
    expect(tags("POST", "/employer/jobs")).toEqual(["jobs", "companies"]);
  });
  it("байгууллагын нэр, лого бүх заранд нөлөөлнө", () => {
    expect(tags("PUT", "/employer/org")).toEqual(["jobs", "companies", "job"]);
    expect(tags("POST", "/employer/org/logo")).toContain("companies");
  });
  it("админы шийдвэр нийтийн жагсаалт, бүх зарын дэлгэрэнгүйг шинэчилнэ", () => {
    for (const path of ["/admin/jobs/1010", "/admin/orgs/company-8", "/admin/reports/report-1"]) expect(tags("PATCH", path)).toEqual(["jobs", "companies", "job"]);
    expect(tags("PATCH", "/admin/special-requests/sr-1")).toEqual([]);
    expect(tags("POST", "/admin/search")).toEqual([]);
  });
  it("унших болон хамааралгүй хүсэлт кэшийг хөндөхгүй", () => {
    expect(tags("GET", "/employer/jobs/1001")).toEqual([]);
    expect(tags("PUT", "/me/saved/1001")).toEqual([]);
  });
});
