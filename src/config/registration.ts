/**
 * Горилогчийн бүртгэлийн сонголт (Dlg-Register, 4-р үе шатанд цонх болно).
 * Товч бүртгэлийн маягт 7 талбартай (contracts/openapi.yaml ProfileInput, kind: quick). Artboard-ын «8 асуулт»-ыг
 * апп-д «7 асуулт» гэж бичнэ (D-005).
 */
export const QUICK_PROFILE_FIELDS = ["fullName", "phone", "locationId", "desiredJobId", "experienceId", "driverLicenseId", "scheduleId"] as const;

export const registrationOptions = {
  quick: {
    title: "Товч бүртгэл",
    description: `Утас, хайж буй ажил, байршил гэх мэт ${QUICK_PROFILE_FIELDS.length} асуулт.`,
  },
} as const;
