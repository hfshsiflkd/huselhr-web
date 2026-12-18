/** Админ (зуучлалын ажилтан): дараалал, байгууллага, зар, гомдол, мессеж, тусгай хүсэлт. */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "../client";
import { qk } from "./keys";
import type { BodyOf, QueryOf } from "./types";

function useInvalidateAdmin() {
  const client = useQueryClient();
  return () => void client.invalidateQueries({ queryKey: qk.admin.all });
}

export function useAdminQueue(query: QueryOf<"/admin/queue"> = {}) {
  return useQuery({ queryKey: qk.admin.queue(query), queryFn: () => unwrap(api.GET("/admin/queue", { params: { query } })) });
}

export function useAdminOrg(id: string) {
  return useQuery({ queryKey: qk.admin.org(id), queryFn: () => unwrap(api.GET("/admin/orgs/{id}", { params: { path: { id } } })) });
}

export function useUpdateAdminOrg(id: string) {
  const invalidate = useInvalidateAdmin();
  return useMutation({ mutationFn: (body: BodyOf<"/admin/orgs/{id}", "patch">) => unwrap(api.PATCH("/admin/orgs/{id}", { params: { path: { id } }, body })), onSuccess: invalidate });
}

export function useAdminJob(id: string) {
  return useQuery({ queryKey: qk.admin.job(id), queryFn: () => unwrap(api.GET("/admin/jobs/{id}", { params: { path: { id } } })) });
}

export function useUpdateAdminJob(id: string) {
  const invalidate = useInvalidateAdmin();
  return useMutation({ mutationFn: (body: BodyOf<"/admin/jobs/{id}", "patch">) => unwrap(api.PATCH("/admin/jobs/{id}", { params: { path: { id } }, body })), onSuccess: invalidate });
}

export function useAdminReport(id: string) {
  return useQuery({ queryKey: qk.admin.report(id), queryFn: () => unwrap(api.GET("/admin/reports/{id}", { params: { path: { id } } })) });
}

export function useResolveAdminReport(id: string) {
  const invalidate = useInvalidateAdmin();
  return useMutation({ mutationFn: (body: BodyOf<"/admin/reports/{id}", "patch">) => unwrap(api.PATCH("/admin/reports/{id}", { params: { path: { id } }, body })), onSuccess: invalidate });
}

export function useAdminMessages(query: QueryOf<"/admin/messages"> = {}) {
  return useQuery({ queryKey: qk.admin.messages(query), queryFn: () => unwrap(api.GET("/admin/messages", { params: { query } })) });
}

/** Мессежид хариулах (x-status: proposed). */
export function useReplyAdminMessage(threadId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: BodyOf<"/admin/messages/{id}/replies", "post">) => unwrap(api.POST("/admin/messages/{id}/replies", { params: { path: { id: threadId } }, body })),
    onSuccess: () => void client.invalidateQueries({ queryKey: qk.admin.all }),
  });
}

export function useAdminSpecialRequest(id: string) {
  return useQuery({ queryKey: qk.admin.specialRequest(id), queryFn: () => unwrap(api.GET("/admin/special-requests/{id}", { params: { path: { id } } })) });
}

export function useUpdateAdminSpecialRequest(id: string) {
  const invalidate = useInvalidateAdmin();
  return useMutation({
    mutationFn: (body: BodyOf<"/admin/special-requests/{id}", "patch">) => unwrap(api.PATCH("/admin/special-requests/{id}", { params: { path: { id } }, body })),
    onSuccess: invalidate,
  });
}
