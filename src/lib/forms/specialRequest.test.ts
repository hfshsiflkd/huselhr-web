// @vitest-environment node
import { describe, expect, it } from "vitest";
import { specialRequestDefaults, specialRequestSchema, splitEmployers, toSpecialRequestBody, type SpecialRequestValues } from "./specialRequest";

const seeker: SpecialRequestValues = {
  requesterType: "seeker",
  professionId: "sales-rep",
  industryGroupId: "import",
  currentEmployer: " Одоогийн байгууллага ",
  previousEmployers: "А байгууллага, Б байгууллага,, А байгууллага",
  preferredContactTimeId: "",
};

function errorsOf(values: SpecialRequestValues): Record<string, string> {
  const result = specialRequestSchema.safeParse(values);
  if (result.success) return {};
  return Object.fromEntries(result.error.issues.map((issue) => [issue.path.join("."), issue.message]));
}

describe("specialRequestSchema", () => {
  it("ажил горилогч: заавал талбарууд", () => {
    expect(errorsOf(specialRequestDefaults("seeker"))).toEqual({
      professionId: "Ажил мэргэжлээ сонгоно уу.",
      industryGroupId: "Салбарын бүлгээ сонгоно уу.",
      currentEmployer: "Одоо ажиллаж буй байгууллагаа бичнэ үү.",
    });
  });

  it("ажил олгогч: байгууллагын талбар шаардахгүй", () => {
    expect(errorsOf(specialRequestDefaults("employer"))).toEqual({
      professionId: "Ажил мэргэжлээ сонгоно уу.",
      industryGroupId: "Салбарын бүлгээ сонгоно уу.",
    });
    expect(errorsOf({ ...specialRequestDefaults("employer"), professionId: "sales-rep", industryGroupId: "import" })).toEqual({});
  });

  it("өмнөх байгууллага: 10 хүртэл, нэр бүр 120 хүртэл", () => {
    const many = Array.from({ length: 11 }, (_, i) => `Байгууллага ${i}`).join(", ");
    expect(errorsOf({ ...seeker, previousEmployers: many })).toEqual({ previousEmployers: "10 хүртэл байгууллага бичнэ үү." });
    expect(errorsOf({ ...seeker, previousEmployers: "а".repeat(121) })).toHaveProperty("previousEmployers");
    expect(errorsOf(seeker)).toEqual({});
  });

  it("таслалаар задлах", () => {
    expect(splitEmployers("А, Б ,, А ,")).toEqual(["А", "Б"]);
    expect(splitEmployers("  ")).toEqual([]);
  });

  it("гэрээний body: горилогч ба ажил олгогч", () => {
    expect(toSpecialRequestBody(seeker)).toEqual({
      requesterType: "seeker",
      professionId: "sales-rep",
      industryGroupId: "import",
      currentEmployer: "Одоогийн байгууллага",
      previousEmployers: ["А байгууллага", "Б байгууллага"],
      preferredContactTimeId: null,
    });
    expect(toSpecialRequestBody({ ...seeker, requesterType: "employer", preferredContactTimeId: "morning" })).toEqual({
      requesterType: "employer",
      professionId: "sales-rep",
      industryGroupId: "import",
      currentEmployer: null,
      previousEmployers: [],
      preferredContactTimeId: "morning",
    });
  });
});
