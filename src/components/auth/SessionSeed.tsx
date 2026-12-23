"use client";
import type { ReactNode } from "react";
import type { Me } from "@/lib/api/schema";
import { ServerUserContext } from "./context";

/** Browser-ийн session ирэх хүртэл серверээс ирсэн хэрэглэгчийг харуулна. Дараа нь AuthProvider-ийнх давуу. */
export function SessionSeed({ user, children }: { user: Me; children: ReactNode }) {
  return <ServerUserContext value={user}>{children}</ServerUserContext>;
}
