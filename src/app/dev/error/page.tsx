import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Алдааны туршилт",
  robots: { index: false, follow: false },
};

/** Хөгжүүлэлтийн хэрэгсэл: Sys-500 (app/error.tsx)-ийг харахын тулд санаатай алдаа шиднэ. Production-д 404. */
export default function DevErrorPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  throw new Error("dev/error: Sys-500-ийг шалгах санаатай алдаа");
}
