import "server-only";
import type { ReactNode } from "react";
import { getSession } from "@/lib/api/server";
import { SessionSeed } from "./SessionSeed";

/** Самбарын хүрээг хэрэглэгчийн нэр, цэстэй нь серверээс зурна. Эрхийг proxy.ts шалгасан байна. Suspense дотор хэрэглэнэ. */
export async function ServerSession({ children }: { children: ReactNode }) {
  const user = await getSession().catch(() => null);
  return user ? <SessionSeed user={user}>{children}</SessionSeed> : children;
}
