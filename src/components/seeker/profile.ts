import { z } from "zod";
import type { Profile, ProfileInput } from "@/lib/api/schema";
export function defaults(p?: Profile): ProfileInput {
  return {
    kind: p?.kind ?? "full",
    fullName: p?.fullName ?? "",
    phone: p?.phone ?? "",
    locationId: p?.location.id ?? "",
    desiredJobId: p?.desiredJob.id ?? "",
    experienceId: p?.experience.id ?? "",
    driverLicenseId: p?.driverLicense.id ?? "",
    salesChannelIds: p?.salesChannels.map((x) => x.id) ?? [],
    scheduleId: p?.schedule.id ?? "",
    birthYear: p?.birthYear ?? undefined,
    gender: p?.gender ?? undefined,
    email: p?.email ?? "",
    registerNumber: p?.registerNumber ?? "",
    educationLevelId: p?.educationLevel?.id ?? "",
    major: p?.major ?? "",
    lastPosition: p?.lastPosition ?? "",
    salaryExpectationId: p?.salaryExpectation?.id ?? "",
    startTimingId: p?.startTiming?.id ?? "",
    productIds: p?.products.map((x) => x.id) ?? [],
    about: p?.about ?? "",
    poolConsent: p?.poolConsent ?? false,
    hideFromCurrentEmployer: p?.hideFromCurrentEmployer ?? false,
    consentAccepted: false,
  };
}
export const groups = [
  [
    "fullName",
    "phone",
    "locationId",
    "desiredJobId",
    "experienceId",
    "driverLicenseId",
    "salesChannelIds",
    "scheduleId",
  ],
  ["birthYear", "gender", "email", "registerNumber"],
  ["educationLevelId", "major"],
  ["lastPosition", "salaryExpectationId", "startTimingId", "productIds", "about"],
  ["poolConsent", "hideFromCurrentEmployer"],
] as const satisfies readonly (readonly (keyof ProfileInput)[])[];
const choice = z.string().min(1, "Сонгоно уу.");
export const changedFields = z
  .object({
    fullName: z.string().trim().min(1, "Овог нэрээ бичнэ үү.").max(100, "100 тэмдэгт хүртэл"),
    phone: z.string().regex(/^\d{8}$/, "8 оронтой дугаар оруулна уу."),
    locationId: choice,
    desiredJobId: choice,
    experienceId: choice,
    driverLicenseId: choice,
    scheduleId: choice,
    email: z.union([z.literal(""), z.email()]).nullable(),
    about: z.string().max(500, "500 тэмдэгт хүртэл").nullable(),
    consentAccepted: z.boolean().refine((v) => v, "Гэрээг зөвшөөрнө үү."),
  })
  .partial();
export function valuesForSave(
  values: ProfileInput,
  changed: (key: keyof ProfileInput) => boolean,
  creating: boolean,
  index?: number,
) {
  const keys =
    index === undefined ? (values.kind === "quick" ? [...groups[0], ...groups[4]] : groups.flat()) : groups[index];
  const result = Object.fromEntries(
    keys.filter((k) => creating || changed(k)).map((k) => [k, values[k]]),
  ) as Partial<ProfileInput>;
  if (creating) {
    result.consentAccepted = values.consentAccepted;
    result.kind = index === undefined ? values.kind : "quick";
  } else if (index === undefined && changed("kind")) result.kind = values.kind;
  return result;
}
