import { describe, expect, it } from "vitest";
import { isCurrentPath } from "./isCurrentPath";

describe("isCurrentPath", () => {
  it("«/» зөвхөн яг таарахад идэвхтэй", () => {
    expect(isCurrentPath("/", "/")).toBe(true);
    expect(isCurrentPath("/jobs", "/")).toBe(false);
  });

  it("дэд хаяг эх холбоосоо идэвхжүүлнэ, query-г үл тооно", () => {
    expect(isCurrentPath("/me/saved", "/me/saved")).toBe(true);
    expect(isCurrentPath("/employers/abc", "/employers")).toBe(true);
    expect(isCurrentPath("/login", "/login?mode=register")).toBe(true);
    expect(isCurrentPath("/employersx", "/employers")).toBe(false);
  });

  it("илүү нарийн ах дүү холбоос таарвал ерөнхий нь идэвхгүй", () => {
    const siblings = ["/", "/employer/jobs", "/employer/applications", "/employer"];
    expect(isCurrentPath("/employer/jobs/12", "/employer", siblings)).toBe(false);
    expect(isCurrentPath("/employer/jobs/12", "/employer/jobs", siblings)).toBe(true);
    expect(isCurrentPath("/employer/settings", "/employer", siblings)).toBe(true);
  });

  it("pathname байхгүй бол идэвхгүй", () => {
    expect(isCurrentPath(null, "/")).toBe(false);
  });
});
