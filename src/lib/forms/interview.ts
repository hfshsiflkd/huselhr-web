/** Ярилцлагад урих (Dlg-Cand) ба горилогчийн санд санал илгээх маягт. Цаг нь Улаанбаатарын цаг (UTC+8). */
import { z } from "zod";
import type { BodyOf } from "@/lib/api/queries/types";

export type InterviewBody = NonNullable<BodyOf<"/employer/applications/{id}", "patch">["interview"]>;
export type OfferBody = BodyOf<"/employer/candidates/{id}/offers", "post">;

export const OFFER_MESSAGE_MAX = 1000;
export const ADDRESS_MAX = 200;
export const MAX_SLOTS = 3;

/** `datetime-local` утга («2026-12-20T10:00») → ISO. */
export const toUbDateTime = (local: string) => `${local.slice(0, 16)}:00+08:00`;
/** `date` утга → тухайн өдрийн төгсгөл. */
export const toUbDayEnd = (date: string) => `${date.slice(0, 10)}T23:59:00+08:00`;
/** ISO → `datetime-local` утга (засахад). */
export function toLocalInput(iso: string): string {
  return new Date(Date.parse(iso) + 8 * 3_600_000).toISOString().slice(0, 16);
}

const future = (iso: string) => Date.parse(iso) > Date.now();
const format = z.enum(["inPerson", "online"], "Ярилцлагын хэлбэрээ сонгоно уу.");
const address = z.string().trim().max(ADDRESS_MAX, `Хаяг ${ADDRESS_MAX} тэмдэгтээс ихгүй байна.`);

function requireAddress(value: { format: string; address: string }, ctx: z.RefinementCtx) {
  if (value.format === "inPerson" && !value.address) {
    ctx.addIssue({ code: "custom", path: ["address"], message: "Ярилцлагын хаягаа бичнэ үү." });
  }
}

export const interviewSchema = z
  .object({
    at: z.string().min(1, "Ярилцлагын цагаа оруулна уу.").refine((value) => !value || future(toUbDateTime(value)), "Ирээдүйн цаг сонгоно уу."),
    format,
    address,
  })
  .superRefine(requireAddress);
export type InterviewValues = z.input<typeof interviewSchema>;
export const INTERVIEW_DEFAULTS: InterviewValues = { at: "", format: "inPerson", address: "" };

export function toInterviewBody(values: InterviewValues): InterviewBody {
  return { at: toUbDateTime(values.at), format: values.format, address: values.format === "inPerson" ? values.address.trim() : null };
}

export const offerSchema = z
  .object({
    jobId: z.string(),
    message: z.string().trim().min(1, "Саналын текстээ бичнэ үү.").max(OFFER_MESSAGE_MAX, `Санал ${OFFER_MESSAGE_MAX} тэмдэгтээс ихгүй байна.`),
    format,
    address,
    slots: z
      .array(z.object({ at: z.string() }))
      .min(1)
      .max(MAX_SLOTS),
    respondBy: z.string().min(1, "Хариу өгөх хугацаагаа сонгоно уу.").refine((value) => !value || future(toUbDayEnd(value)), "Ирээдүйн огноо сонгоно уу."),
  })
  .superRefine((value, ctx) => {
    requireAddress(value, ctx);
    value.slots.forEach(({ at }, index) => {
      const message = !at
        ? "Ярилцлагын цагаа оруулна уу."
        : !future(toUbDateTime(at))
          ? "Ирээдүйн цаг сонгоно уу."
          : value.slots.findIndex((slot) => slot.at === at) !== index
            ? "Энэ цагийг аль хэдийн оруулсан."
            : null;
      if (message) ctx.addIssue({ code: "custom", path: ["slots", index, "at"], message });
    });
  });
export type OfferValues = z.input<typeof offerSchema>;
export const OFFER_DEFAULTS: OfferValues = { jobId: "", message: "", format: "inPerson", address: "", slots: [{ at: "" }], respondBy: "" };

export function toOfferBody(values: OfferValues): OfferBody {
  return {
    jobId: values.jobId || null,
    message: values.message.trim(),
    interviewFormat: values.format,
    address: values.format === "inPerson" ? values.address.trim() : null,
    proposedSlots: values.slots.map(({ at }) => toUbDateTime(at)),
    respondBy: toUbDayEnd(values.respondBy),
  };
}
