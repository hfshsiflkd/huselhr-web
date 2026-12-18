/**
 * Pub-Employers «Байгууллага бүртгүүлэх» (`POST /employers`, EmployerRegistrationInput).
 */
import { z } from "zod";
import type { BodyOf } from "@/lib/api/queries/types";
import { EMAIL_PATTERN, FORM_MSG, ORG_REGISTER_PATTERN, PHONE_PATTERN } from "./messages";

const text = (required: string, max: number) => z.string().trim().min(1, required).max(max, FORM_MSG.tooLong(max));

export const employerRegistrationSchema = z.object({
  name: text("Байгууллагын нэрээ бичнэ үү.", 120),
  registerNumber: z.string().trim().regex(ORG_REGISTER_PATTERN, FORM_MSG.orgRegister),
  industryId: z.string().min(1, "Үйл ажиллагааны чиглэлээ сонгоно уу."),
  contactName: text("Холбогдох хүний нэрийг бичнэ үү.", 100),
  contactPosition: text("Албан тушаалаа бичнэ үү.", 100),
  phone: z.string().trim().regex(PHONE_PATTERN, FORM_MSG.phone),
  email: z.string().trim().max(120, FORM_MSG.tooLong(120)).regex(EMAIL_PATTERN, FORM_MSG.email),
  contractAccepted: z.boolean().refine((value) => value, FORM_MSG.consent),
  marketingConsent: z.boolean(),
});

export type EmployerRegistrationValues = z.infer<typeof employerRegistrationSchema>;

export const EMPLOYER_REGISTRATION_DEFAULTS: EmployerRegistrationValues = {
  name: "",
  registerNumber: "",
  industryId: "",
  contactName: "",
  contactPosition: "",
  phone: "",
  email: "",
  contractAccepted: false,
  marketingConsent: false,
};

/** Шалгасан утга → гэрээний body (trim хийсэн). */
export function toEmployerRegistrationBody(values: EmployerRegistrationValues): BodyOf<"/employers", "post"> {
  return employerRegistrationSchema.parse(values);
}
