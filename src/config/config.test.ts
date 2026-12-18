// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import YAML from "yaml";
import { QUICK_PROFILE_FIELDS, registrationOptions } from "./registration";
import { formatMegabytes, uploadHint, uploadLimits } from "./uploads";

const openapi = YAML.parse(readFileSync(path.resolve(process.cwd(), "contracts/openapi.yaml"), "utf8"));

describe("config", () => {
  it("товч бүртгэл: гэрээний заавал талбар 7 (kind-аас бусад), текст «7 асуулт»", () => {
    const required: string[] = openapi.components.schemas.ProfileInput.required;
    expect(required.filter((name) => name !== "kind")).toEqual([...QUICK_PROFILE_FIELDS]);
    expect(registrationOptions.quick.description).toBe("Утас, хайж буй ажил, байршил гэх мэт 7 асуулт.");
  });

  it("лого 2MB, CV 5MB (гэрээний CvFile.sizeBytes-тэй ижил)", () => {
    expect(uploadLimits.logo.maxBytes).toBe(2 * 1024 * 1024);
    expect(uploadHint("logo")).toBe("PNG, JPG, SVG · 2MB хүртэл");
    expect(openapi.components.schemas.CvFile.properties.sizeBytes.maximum).toBe(uploadLimits.cv.maxBytes);
    expect(formatMegabytes(7.2 * 1024 * 1024)).toBe("7.2MB");
  });
});
