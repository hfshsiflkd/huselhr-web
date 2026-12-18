// @vitest-environment node
import { describe, expect, it } from "vitest";
import { contactInfo, contractById, contracts, LEGAL_EFFECTIVE_DATE, privacyPolicy } from "./legal";

describe("legal config", () => {
  it("гэрээ бүр өвөрмөц id, хувилбартай, нөхцөлтэй", () => {
    expect(contracts.map((c) => c.id)).toEqual(["employer", "seeker", "special"]);
    expect(new Set(contracts.map((c) => c.code)).size).toBe(contracts.length);
    for (const contract of contracts) {
      expect(contract.code).toMatch(/^[А-ЯӨҮЁ]+-\d+\.\d+$/);
      expect(contract.terms.length).toBeGreaterThan(0);
      expect(contractById(contract.id)).toBe(contract);
    }
  });

  it("[..] орлуулагч бодит утгаар солигдоогүй", () => {
    expect(LEGAL_EFFECTIVE_DATE).toBe("[ХҮЧИНТЭЙ ОГНОО]");
    expect(contracts.every((c) => c.effectiveDate === LEGAL_EFFECTIVE_DATE)).toBe(true);
    expect(privacyPolicy).toEqual({ version: "[ХУВИЛБАР]", effectiveDate: LEGAL_EFFECTIVE_DATE });
    expect(contactInfo.email).toBe("[ИМЭЙЛ]");
    expect(contactInfo.phone).toBe("[УТАС]");
  });
});
