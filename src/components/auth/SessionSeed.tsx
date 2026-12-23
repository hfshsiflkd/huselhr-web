"use client";
import type { ReactNode } from "react";
import type { Me } from "@/lib/api/schema";
import { AuthContext, useAuth } from "./context";

/** Browser-ийн session ирэх хүртэл серверээс ирсэн хэрэглэгчийг харуулна. Дараа нь AuthProvider-ийнх давуу. */
export function SessionSeed({ user, children }: { user: Me; children: ReactNode }) {
  const auth = useAuth();
  return <AuthContext value={!auth || auth.ready ? auth : { ...auth, user, ready: true }}>{children}</AuthContext>;
}
