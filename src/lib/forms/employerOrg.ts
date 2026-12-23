/** Emp-Org «Байгууллагын мэдээлэл» (`PUT /employer/org`). Нэр, регистрийг зуучлалын ажилтан солино. */
import { z } from "zod";
import type { EmployerOrg } from "@/lib/api/schema";
import { EMAIL_PATTERN, FORM_MSG, PHONE_PATTERN } from "./messages";

const text = (required: string, max: number) => z.string().trim().min(1, required).max(max, FORM_MSG.tooLong(max));

export const employerOrgSchema = z.object({
  industryId: z.string().min(1, "Үйл ажиллагааны чиглэлээ сонгоно уу."),
  employeeCountId: z.string().min(1, "Ажилтны тоогоо сонгоно уу."),
  description: z.string().trim().max(1000, FORM_MSG.tooLong(1000)),
  contactName: text("Холбогдох хүний нэрийг бичнэ үү.", 100),
  contactPosition: text("Албан тушаалаа бичнэ үү.", 100),
  phone: z.string().trim().regex(PHONE_PATTERN, FORM_MSG.phone),
  email: z.string().trim().max(120, FORM_MSG.tooLong(120)).regex(EMAIL_PATTERN, FORM_MSG.email),
});

export type EmployerOrgValues = z.infer<typeof employerOrgSchema>;

export function toEmployerOrgValues(org: EmployerOrg): EmployerOrgValues {
  return {
    industryId: org.industry.id,
    employeeCountId: org.employeeCount?.id ?? "",
    description: org.description ?? "",
    contactName: org.contactName,
    contactPosition: org.contactPosition,
    phone: org.phone,
    email: org.email,
  };
}

/** Лого тусдаа байршдаг тул `logoUrl` илгээхгүй (орхивол хэвээр). */
export function toEmployerOrgBody(values: EmployerOrgValues) {
  const { description, ...rest } = employerOrgSchema.parse(values);
  return { ...rest, description: description || null };
}
