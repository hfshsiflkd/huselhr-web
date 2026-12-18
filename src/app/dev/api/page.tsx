import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { API_GROUPS } from "@/lib/api/groups";
import { publicServerApi, serverApi } from "@/lib/api/server";
import { getEnv, isLiveGroup } from "@/lib/env";
import styles from "../ui/page.module.css";

export const metadata: Metadata = {
  title: "API давхарга",
  robots: { index: false, follow: false },
};

/** Хөгжүүлэлтийн хэрэгсэл: серверийн adapter бүлэг бүрт mock эсвэл live руу явж байгааг харуулна. Production-д 404. */
export default function DevApiPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  return (
    <main className={styles.page}>
      <div className={styles.head}>
        <h1>API давхарга</h1>
        <p>Серверийн adapter (src/lib/api/server.ts) ба бүлгийн тохиргоо (API_LIVE_ENDPOINTS).</p>
      </div>
      <Suspense fallback={<p>Ачаалж байна…</p>}>
        <Report />
      </Suspense>
    </main>
  );
}

async function Report() {
  await connection();
  const env = getEnv();
  const jobs = await publicServerApi.GET("/jobs", { params: { query: { page: 1 } } });
  const taxonomies = await publicServerApi.GET("/taxonomies");
  const me = await serverApi.GET("/me");
  return (
    <>
      <section>
        <h2>Бүлгүүд</h2>
        <p>Орчин: {env.NEXT_PUBLIC_ENV}. Backend хаяг: {env.API_BASE_URL ? "тохируулсан" : "байхгүй"}.</p>
        <ul data-testid="groups">
          {API_GROUPS.map((group) => (
            <li key={group}>
              {group}: {isLiveGroup(env, group) ? "live" : "mock"}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Шалгалт</h2>
        <ul data-testid="checks">
          <li>
            GET /jobs?page=1 → {jobs.response.status}, эх үүсвэр {jobs.response.headers.get("x-hr-source") ?? "?"}, зар {jobs.data?.items.length ?? 0} / {jobs.data?.total ?? 0}
          </li>
          <li>
            GET /taxonomies → {taxonomies.response.status}, эх үүсвэр {taxonomies.response.headers.get("x-hr-source") ?? "?"}, байршил {taxonomies.data?.locations.length ?? 0}
          </li>
          <li>
            GET /me → {me.response.status}, эх үүсвэр {me.response.headers.get("x-hr-source") ?? "?"}
          </li>
        </ul>
        <ol>
          {jobs.data?.items.map((job) => (
            <li key={job.id}>{job.title}</li>
          ))}
        </ol>
      </section>
    </>
  );
}
