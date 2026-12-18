/**
 * Pub-Special «Хүсэлтийн бүртгэл» (`POST /special-requests`, SpecialRequestInput).
 * Ажил горилогчид «Одоо ажиллаж буй байгууллага» заавал (ашиг сонирхлын зөрчил шалгах), ажил олгогчид энэ хоёр
 * талбар харагдахгүй (D-007).
 */
import { z } from "zod";
import type { BodyOf } from "@/lib/api/queries/types";
import { FORM_MSG } from "./messages";

export const REQUESTER_TYPES = ["seeker", "employer"] as const;
export type RequesterType = (typeof REQUESTER_TYPES)[number];

const EMPLOYER_MAX = 120;
const PREVIOUS_MAX_ITEMS = 10;

/** «Таслалаар тусгаарлана»: хоосныг хасаж, давхардлыг арилгана. */
export function splitEmployers(value: string): string[] {
  return [...new Set(value.split(/[,،、]/).map((item) => item.trim()).filter(Boolean))];
}

export const specialRequestSchema = z
  .object({
    requesterType: z.enum(REQUESTER_TYPES),
    professionId: z.string().min(1, "Ажил мэргэжлээ сонгоно уу."),
    industryGroupId: z.string().min(1, "Салбарын бүлгээ сонгоно уу."),
    currentEmployer: z.string().trim().max(EMPLOYER_MAX, FORM_MSG.tooLong(EMPLOYER_MAX)),
    previousEmployers: z.string(),
    preferredContactTimeId: z.string(),
  })
  .superRefine((values, ctx) => {
    if (values.requesterType !== "seeker") return;
    if (!values.currentEmployer) {
      ctx.addIssue({ code: "custom", path: ["currentEmployer"], message: "Одоо ажиллаж буй байгууллагаа бичнэ үү." });
    }
    const previous = splitEmployers(values.previousEmployers);
    if (previous.length > PREVIOUS_MAX_ITEMS) {
      ctx.addIssue({ code: "custom", path: ["previousEmployers"], message: `${PREVIOUS_MAX_ITEMS} хүртэл байгууллага бичнэ үү.` });
    } else if (previous.some((name) => name.length > EMPLOYER_MAX)) {
      ctx.addIssue({ code: "custom", path: ["previousEmployers"], message: `Байгууллага бүрийн нэрийг ${FORM_MSG.tooLong(EMPLOYER_MAX)}` });
    }
  });

export type SpecialRequestValues = z.infer<typeof specialRequestSchema>;

export function specialRequestDefaults(requesterType: RequesterType = "seeker"): SpecialRequestValues {
  return { requesterType, professionId: "", industryGroupId: "", currentEmployer: "", previousEmployers: "", preferredContactTimeId: "" };
}

/** Маягтын утга → гэрээний body. Ажил олгогчид байгууллагын талбаруудыг илгээхгүй. */
export function toSpecialRequestBody(values: SpecialRequestValues): BodyOf<"/special-requests", "post"> {
  const seeker = values.requesterType === "seeker";
  return {
    requesterType: values.requesterType,
    professionId: values.professionId,
    industryGroupId: values.industryGroupId,
    currentEmployer: seeker ? values.currentEmployer.trim() || null : null,
    previousEmployers: seeker ? splitEmployers(values.previousEmployers) : [],
    preferredContactTimeId: values.preferredContactTimeId || null,
  };
}
