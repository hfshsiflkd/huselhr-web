/** Админ (зуучлалын ажилтан): дараалал, хайлт, байгууллага, зар, гомдол, мессеж, тусгай хүсэлт. */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "../client";
import { qk } from "./keys";
import type { BodyOf, QueryOf } from "./types";

/** Цэсний тоог минут тутам шинэчилнэ (хуудас харагдаж байхад). */
const SUMMARY_POLL_MS = 60_000;
const MESSAGES_POLL_MS = 30_000;

/** Шийдвэр зар нийтлэх, хаах, байгууллагын тэмдгийг өөрчилдөг тул нийтийн жагсаалтыг хамт шинэчилнэ. */
function useInvalidateAdmin() {
  const client = useQueryClient();
  return () => {
    for (const queryKey of [qk.admin.all, qk.jobs.all, qk.companies.all]) void client.invalidateQueries({ queryKey });
  };
}

export function useAdminQueue(query: QueryOf<"/admin/queue"> = {}) {
  return useQuery({
    queryKey: qk.admin.queue(query),
    queryFn: () => unwrap(api.GET("/admin/queue", { params: { query } })),
    placeholderData: keepPreviousData,
  });
}

/** Хэсэг бүрийн тоо (цэс, нүүрийн картууд). */
export function useAdminSummary(enabled = true) {
  const query = { pageSize: 1 };
  return useQuery({
    queryKey: qk.admin.queue(query),
    queryFn: () => unwrap(api.GET("/admin/queue", { params: { query } })),
    refetchInterval: SUMMARY_POLL_MS,
    enabled,
  });
}

/** Хайлтын үг (утас байж болно) кэшийн түлхүүрт үлдэхгүйн тулд mutation. */
export function useAdminSearch() {
  return useMutation({ mutationFn: (body: BodyOf<"/admin/search", "post">) => unwrap(api.POST("/admin/search", { body })), gcTime: 0 });
}

export function useAdminOrg(id: string) {
  return useQuery({ queryKey: qk.admin.org(id), queryFn: () => unwrap(api.GET("/admin/orgs/{id}", { params: { path: { id } } })) });
}

export function useUpdateAdminOrg(id: string) {
  const invalidate = useInvalidateAdmin();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: BodyOf<"/admin/orgs/{id}", "patch">) => unwrap(api.PATCH("/admin/orgs/{id}", { params: { path: { id } }, body })),
    onSuccess: (org, body) => {
      client.setQueryData(qk.admin.org(id), org);
      if (body.status) invalidate();
    },
  });
}

export function useAdminJob(id: string) {
  return useQuery({ queryKey: qk.admin.job(id), queryFn: () => unwrap(api.GET("/admin/jobs/{id}", { params: { path: { id } } })) });
}

export function useUpdateAdminJob(id: string) {
  const invalidate = useInvalidateAdmin();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: BodyOf<"/admin/jobs/{id}", "patch">) => unwrap(api.PATCH("/admin/jobs/{id}", { params: { path: { id } }, body })),
    onSuccess: (job) => {
      client.setQueryData(qk.admin.job(id), job);
      invalidate();
    },
  });
}

export function useAdminReport(id: string) {
  return useQuery({ queryKey: qk.admin.report(id), queryFn: () => unwrap(api.GET("/admin/reports/{id}", { params: { path: { id } } })) });
}

export function useResolveAdminReport(id: string) {
  const invalidate = useInvalidateAdmin();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: BodyOf<"/admin/reports/{id}", "patch">) => unwrap(api.PATCH("/admin/reports/{id}", { params: { path: { id } }, body })),
    onSuccess: (report) => {
      client.setQueryData(qk.admin.report(id), report);
      invalidate();
    },
  });
}

export function useAdminMessages(query: QueryOf<"/admin/messages"> = {}) {
  return useQuery({
    queryKey: qk.admin.messages(query),
    queryFn: () => unwrap(api.GET("/admin/messages", { params: { query } })),
    placeholderData: keepPreviousData,
    refetchInterval: MESSAGES_POLL_MS,
  });
}

/** Нэг харилцаа: дарааллаас шууд нээх, хариулсны дараа жагсаалтаас гарсан ч харуулах. */
export function useAdminThread(id: string) {
  return useQuery({
    queryKey: qk.admin.thread(id),
    queryFn: () => unwrap(api.GET("/admin/messages/{id}", { params: { path: { id } } })),
    refetchInterval: MESSAGES_POLL_MS,
  });
}

export function useResolveAdminThread(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => unwrap(api.PATCH("/admin/messages/{id}", { params: { path: { id } }, body: { status: "resolved" } })),
    onSuccess: (thread) => {
      client.setQueryData(qk.admin.thread(id), thread);
      void client.invalidateQueries({ queryKey: qk.admin.all });
    },
  });
}

export function useReplyAdminMessage(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: BodyOf<"/admin/messages/{id}/replies", "post">) => unwrap(api.POST("/admin/messages/{id}/replies", { params: { path: { id } }, body })),
    // Илгээх товч шинэ мессеж харагдах хүртэл ачааллын төлөвтэй.
    onSuccess: () => client.invalidateQueries({ queryKey: qk.admin.all }),
  });
}

export function useAdminSpecialRequest(id: string) {
  return useQuery({ queryKey: qk.admin.specialRequest(id), queryFn: () => unwrap(api.GET("/admin/special-requests/{id}", { params: { path: { id } } })) });
}

export function useUpdateAdminSpecialRequest(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: BodyOf<"/admin/special-requests/{id}", "patch">) => unwrap(api.PATCH("/admin/special-requests/{id}", { params: { path: { id } }, body })),
    onSuccess: (request) => {
      client.setQueryData(qk.admin.specialRequest(id), request);
      void client.invalidateQueries({ queryKey: qk.admin.all });
    },
  });
}
