"use client";
import { Suspense, useState, type ReactNode } from "react";

/**
 * Сервер хугацаандаа амжсан бол (`fallback` байхгүй) жагсаалт хүрээтэйгээ нэг дор зурагдана. Амжаагүй бол State-Home-Loading.
 * Эхний сонголтоо хадгална: дараагийн шүүлтэд бүтэц солигдвол React шүүлтүүрийг дахин үүсгэж, фокус алдагдана.
 */
export function ResultsBoundary({ fallback, children }: { fallback: ReactNode; children: ReactNode }) {
  const [streaming] = useState(!!fallback);
  return streaming ? <Suspense fallback={fallback}>{children}</Suspense> : children;
}
