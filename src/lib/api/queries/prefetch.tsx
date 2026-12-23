import "server-only";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { SessionSeed } from "@/components/auth/SessionSeed";
import { withinBudget } from "../budget";
import type { Me } from "../schema";
import { getSession, serverApi, unwrap } from "../server";
import { qk } from "./keys";

/**
 * Самбарын хэрэглэгч, эхний өгөгдлийг серверээс HTML-тэй хамт өгнө: browser JS ачаалаад дахин хүсэлт илгээхийг хүлээхгүй
 * (D-018). Алдаатай эсвэл хугацаандаа амжаагүй хүсэлтийг алгасна, тэр хэсэг browser-оос дахин ачаалж skeleton, алдаагаа
 * өөрөө харуулна. Эрхийг proxy.ts шалгасан байна.
 */
async function Prefetched({ load, children }: { load: (client: QueryClient) => Promise<void>[]; children: ReactNode }) {
  await cookies(); // Хэрэглэгч бүрт өөр: статик shell-д орохгүй.
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  let user: Me | null = null;
  const session = getSession().then(
    (me) => void (user = me),
    () => {},
  );
  await withinBudget(Promise.all([session, ...load(client)]));
  return (
    <HydrationBoundary state={dehydrate(client)}>
      {user ? <SessionSeed user={user}>{children}</SessionSeed> : children}
    </HydrationBoundary>
  );
}

/** Горилогчийн тойм: анкет, тохирох зар. */
export function SeekerOverviewData({ children }: { children: ReactNode }) {
  return (
    <Prefetched
      load={(client) => [
        client.prefetchQuery({ queryKey: qk.me.profile(), queryFn: () => unwrap(serverApi.GET("/me/profile")) }),
        client.prefetchQuery({ queryKey: qk.me.matches(), queryFn: () => unwrap(serverApi.GET("/me/matches")) }),
      ]}
    >
      {children}
    </Prefetched>
  );
}

/** Ажил олгогчийн самбар: тоо, мэдэгдэл. */
export function EmployerHomeData({ children }: { children: ReactNode }) {
  return (
    <Prefetched
      load={(client) => [
        client.prefetchQuery({ queryKey: qk.employer.stats(), queryFn: () => unwrap(serverApi.GET("/employer/stats")) }),
        client.prefetchQuery({ queryKey: qk.me.notifications(), queryFn: () => unwrap(serverApi.GET("/me/notifications")) }),
      ]}
    >
      {children}
    </Prefetched>
  );
}
