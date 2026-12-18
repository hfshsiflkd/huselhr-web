import Link from "next/link";
import { Notice } from "@/components/ui/Notice";
import type { FormFailure } from "@/lib/forms/serverErrors";

/** Маягтын дээд алдаа: нэвтрэх шаардлагатай эсвэл илгээж чадаагүй (талбарын алдаа биш). */
export function FormFailureNotice({ failure, loginHref }: { failure: FormFailure | null; loginHref?: string }) {
  if (!failure || failure.kind === "fields") return null;
  if (failure.kind === "auth") {
    return (
      <Notice tone="warn" title="Нэвтэрч орно уу" role="alert">
        Хүсэлт илгээхийн тулд ажил горилогч эсвэл ажил олгогчоор нэвтэрнэ үү.{" "}
        {loginHref && <Link href={loginHref}>Нэвтрэх</Link>}
      </Notice>
    );
  }
  return (
    <Notice tone="bad" title="Илгээж чадсангүй" role="alert">
      {failure.message ?? "Интернэт холболтоо шалгаад дахин оролдоно уу."}
    </Notice>
  );
}
