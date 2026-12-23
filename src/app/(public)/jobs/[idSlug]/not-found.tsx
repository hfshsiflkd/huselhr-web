import { Suspense } from "react";
import { OwnJob } from "@/components/job/OwnJob";
import { NotFoundPage } from "@/components/layout/NotFoundPage";

/**
 * Нийтэд байхгүй зар: 404. Зөвхөн эзэн байгууллагад нь хянагдаж буй, буцаагдсан зарыг харуулна (State-Job-Pending).
 * Session-ийг browser талд шалгадаг тул хуудас статик, бусдад жинхэнэ HTTP 404 хэвээр.
 */
export default function JobNotFound() {
  return (
    <Suspense fallback={<NotFoundPage />}>
      <OwnJob>
        <NotFoundPage />
      </OwnJob>
    </Suspense>
  );
}
