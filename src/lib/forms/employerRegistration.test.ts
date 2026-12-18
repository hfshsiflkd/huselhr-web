// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  EMPLOYER_REGISTRATION_DEFAULTS,
  employerRegistrationSchema,
  toEmployerRegistrationBody,
  type EmployerRegistrationValues,
} from "./employerRegistration";

const valid: EmployerRegistrationValues = {
  name: "  [БАЙГУУЛЛАГЫН НЭР] ",
  registerNumber: "1234567",
  industryId: "beverage",
  contactName: "[ОВОГ НЭР]",
  contactPosition: "Хүний нөөцийн менежер",
  phone: "99112233",
  email: "hr@example.mn",
  contractAccepted: true,
  marketingConsent: false,
};

function errorsOf(values: EmployerRegistrationValues): Record<string, string> {
  const result = employerRegistrationSchema.safeParse(values);
  if (result.success) return {};
  return Object.fromEntries(result.error.issues.map((issue) => [issue.path.join("."), issue.message]));
}

describe("employerRegistrationSchema", () => {
  it("зөв утгыг trim хийж гэрээний body болгоно", () => {
    expect(toEmployerRegistrationBody(valid)).toEqual({ ...valid, name: "[БАЙГУУЛЛАГЫН НЭР]" });
  });

  it("хоосон маягт: талбар бүрд монгол алдаа", () => {
    expect(errorsOf(EMPLOYER_REGISTRATION_DEFAULTS)).toEqual({
      name: "Байгууллагын нэрээ бичнэ үү.",
      registerNumber: "Регистрийн дугаар 7 оронтой байна.",
      industryId: "Үйл ажиллагааны чиглэлээ сонгоно уу.",
      contactName: "Холбогдох хүний нэрийг бичнэ үү.",
      contactPosition: "Албан тушаалаа бичнэ үү.",
      phone: "Утасны дугаар 8 оронтой байна.",
      email: "Имэйл хаягаа зөв бичнэ үү.",
      contractAccepted: "Нөхцөлийг зөвшөөрнө үү.",
    });
  });

  it("регистр 7, утас 8 оронтой цифр", () => {
    expect(errorsOf({ ...valid, registerNumber: "123456" })).toHaveProperty("registerNumber");
    expect(errorsOf({ ...valid, registerNumber: "12345678" })).toHaveProperty("registerNumber");
    expect(errorsOf({ ...valid, registerNumber: "12З4567" })).toHaveProperty("registerNumber");
    expect(errorsOf({ ...valid, phone: "9911223" })).toEqual({ phone: "Утасны дугаар 8 оронтой байна." });
    expect(errorsOf({ ...valid, phone: " 99112233 " })).toEqual({});
  });

  it("имэйл, урт, зөвшөөрөл", () => {
    expect(errorsOf({ ...valid, email: "hr@" })).toEqual({ email: "Имэйл хаягаа зөв бичнэ үү." });
    expect(errorsOf({ ...valid, name: "а".repeat(121) })).toEqual({ name: "120 тэмдэгтээс ихгүй бичнэ үү." });
    expect(errorsOf({ ...valid, contractAccepted: false })).toEqual({ contractAccepted: "Нөхцөлийг зөвшөөрнө үү." });
    expect(errorsOf({ ...valid, marketingConsent: true })).toEqual({});
  });
});
