import { describe, expect, it } from "vitest";
import { cvValidationError, uploadLimits } from "@/config/uploads";
import { defaults, valuesForSave } from "./profile";
import { sections } from "./nav";
describe("Анкетын хэсэгчилсэн хадгалалт", () => {
  it("өөр хэсгийн талбар ба зөвшөөрлийг илгээхгүй", () => {
    const form = { ...defaults(), major: "Маркетинг", about: "Туршлага" };
    expect(valuesForSave(form, (k) => k === "major" || k === "about", false, 2)).toEqual({ major: form.major });
  });
  it("эхний хэсэг дээр зөвшөөрөлтэй товч анкет үүсгэнэ", () => {
    const result = valuesForSave({ ...defaults(), consentAccepted: true }, () => true, true, 0);
    expect(result).toMatchObject({ kind: "quick", consentAccepted: true });
    expect(result).not.toHaveProperty("gender");
  });
  it("CV хэмжээ болон төрлийг хамтад нь шалгана", () => {
    const file = { name: "cv.PDF", type: "application/pdf", size: uploadLimits.cv.maxBytes };
    expect(cvValidationError(file)).toBeUndefined();
    expect(cvValidationError({ ...file, size: file.size + 1 })).toBeTruthy();
    expect(cvValidationError({ ...file, type: "text/plain" })).toBeTruthy();
    expect(cvValidationError({ ...file, name: "cv.png" })).toBeTruthy();
  });
  it("зөвхөн шинэ саналд уншаагүй тэмдэг тавина", () => {
    const nav = sections({ notificationsUnread: 0, offersNew: 1, matches: 2, saved: 3 });
    expect(nav).toHaveLength(8);
    expect(nav.filter((i) => i.badge?.tone === "unread").map((i) => i.href)).toEqual(["/me/offers"]);
    expect(nav.find((i) => i.href === "/me/saved")?.badge).toEqual({ count: 3, tone: "count" });
  });
});
