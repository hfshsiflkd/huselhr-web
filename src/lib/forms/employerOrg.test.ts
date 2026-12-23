// @vitest-environment node
import { describe, expect, it } from "vitest";
import type { EmployerOrg } from "@/lib/api/schema";
import { employerOrgSchema, toEmployerOrgBody, toEmployerOrgValues, type EmployerOrgValues } from "./employerOrg";

const valid: EmployerOrgValues = {
  industryId: "beverage",
  employeeCountId: "10-49",
  description: " Товч танилцуулга ",
  contactName: "[ОВОГ НЭР]",
  contactPosition: "Хүний нөөцийн менежер",
  phone: "99112233",
  email: "hr@example.mn",
};
const errorsOf = (values: EmployerOrgValues) =>
  Object.fromEntries((employerOrgSchema.safeParse(values).error?.issues ?? []).map((issue) => [issue.path.join("."), issue.message]));

describe("employerOrgSchema", () => {
  it("body: trim, хоосон танилцуулга null, лого ба солигдохгүй талбар илгээхгүй", () => {
    expect(toEmployerOrgBody(valid)).toEqual({ ...valid, description: "Товч танилцуулга" });
    expect(toEmployerOrgBody({ ...valid, description: "  " }).description).toBeNull();
    expect(Object.keys(toEmployerOrgBody(valid))).not.toEqual(expect.arrayContaining(["logoUrl"]));
  });

  it("заавал талбар, утас, имэйлийн монгол алдаа", () => {
    expect(errorsOf({ ...valid, employeeCountId: "", contactName: " ", phone: "[УТАС]", email: "[ИМЭЙЛ]" })).toEqual({
      employeeCountId: "Ажилтны тоогоо сонгоно уу.",
      contactName: "Холбогдох хүний нэрийг бичнэ үү.",
      phone: "Утасны дугаар 8 оронтой байна.",
      email: "Имэйл хаягаа зөв бичнэ үү.",
    });
    expect(errorsOf({ ...valid, description: "а".repeat(1001) })).toEqual({ description: "1000 тэмдэгтээс ихгүй бичнэ үү." });
  });

  it("серверийн хоосон утгыг маягтын хоосон мөр болгоно", () => {
    const org = { ...valid, industry: { id: "beverage", label: "" }, employeeCount: null, description: null } as unknown as EmployerOrg;
    expect(toEmployerOrgValues(org)).toEqual({ ...valid, employeeCountId: "", description: "" });
  });
});
