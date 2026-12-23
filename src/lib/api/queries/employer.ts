/** Ажил олгогч: бүртгэл, байгууллага, зар, өргөдөл, горилогчийн сан, статистик, мессеж, тусгай хүсэлт, санал хүсэлт. */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, downloadFile, unwrap, uploadFile, type DownloadPath } from "../client";
import { qk } from "./keys";
import type { BodyOf, QueryOf } from "./types";

function useInvalidateEmployer() {
  const client = useQueryClient();
  return () => void client.invalidateQueries({ queryKey: qk.employer.all });
}

export function useRegisterEmployer() {
  return useMutation({ mutationFn: (body: BodyOf<"/employers", "post">) => unwrap(api.POST("/employers", { body })) });
}

export function useEmployerOrg() {
  return useQuery({ queryKey: qk.employer.org(), queryFn: () => unwrap(api.GET("/employer/org")) });
}

export function useUpdateEmployerOrg() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: BodyOf<"/employer/org", "put">) => unwrap(api.PUT("/employer/org", { body })),
    onSuccess: (org) => client.setQueryData(qk.employer.org(), org),
  });
}

/** Лого шууд солигдоно: байгууллага ба толгойн session-ийг шинэчилнэ. */
export function useUploadLogo(progress: (percent: number) => void) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => uploadFile("/employer/org/logo", file, progress),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: qk.employer.org() });
      void client.invalidateQueries({ queryKey: qk.me.session() });
      void client.invalidateQueries({ queryKey: qk.companies.all });
    },
  });
}

/** Файлыг татаж хадгална. `fileName`-д хувийн мэдээлэл оруулахгүй. */
export function useDownload() {
  return useMutation({ mutationFn: ({ path, fileName }: { path: DownloadPath; fileName: string }) => downloadFile(path, fileName) });
}

export function useEmployerJobs(query: QueryOf<"/employer/jobs"> = {}) {
  return useQuery({ queryKey: qk.employer.jobs(query), queryFn: () => unwrap(api.GET("/employer/jobs", { params: { query } })) });
}

export function useEmployerJob(id: string) {
  return useQuery({ queryKey: qk.employer.job(id), queryFn: () => unwrap(api.GET("/employer/jobs/{id}", { params: { path: { id } } })) });
}

export function useCreateEmployerJob() {
  const invalidate = useInvalidateEmployer();
  return useMutation({ mutationFn: (body: BodyOf<"/employer/jobs", "post">) => unwrap(api.POST("/employer/jobs", { body })), onSuccess: invalidate });
}

export function useUpdateEmployerJob(id: string) {
  const invalidate = useInvalidateEmployer();
  return useMutation({ mutationFn: (body: BodyOf<"/employer/jobs/{id}", "put">) => unwrap(api.PUT("/employer/jobs/{id}", { params: { path: { id } }, body })), onSuccess: invalidate });
}

export function useUpdateEmployerJobStatus() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string } & BodyOf<"/employer/jobs/{id}/status", "patch">) => unwrap(api.PATCH("/employer/jobs/{id}/status", { params: { path: { id } }, body })),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: qk.employer.all });
      void client.invalidateQueries({ queryKey: qk.jobs.all });
    },
  });
}

export function useEmployerApplications(query: QueryOf<"/employer/applications"> = {}) {
  return useQuery({ queryKey: qk.employer.applications(query), queryFn: () => unwrap(api.GET("/employer/applications", { params: { query } })) });
}

export function useUpdateEmployerApplication() {
  const invalidate = useInvalidateEmployer();
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string } & BodyOf<"/employer/applications/{id}", "patch">) => unwrap(api.PATCH("/employer/applications/{id}", { params: { path: { id } }, body })),
    onSuccess: invalidate,
  });
}

export function useCandidates(query: QueryOf<"/employer/candidates"> = {}) {
  return useQuery({ queryKey: qk.employer.candidates(query), queryFn: () => unwrap(api.GET("/employer/candidates", { params: { query } })) });
}

export function useCandidate(id: string) {
  return useQuery({ queryKey: qk.employer.candidate(id), queryFn: () => unwrap(api.GET("/employer/candidates/{id}", { params: { path: { id } } })) });
}

export function useSendOffer(candidateId: string) {
  const invalidate = useInvalidateEmployer();
  return useMutation({
    mutationFn: (body: BodyOf<"/employer/candidates/{id}/offers", "post">) => unwrap(api.POST("/employer/candidates/{id}/offers", { params: { path: { id: candidateId } }, body })),
    onSuccess: invalidate,
  });
}

export function useEmployerStats(query: QueryOf<"/employer/stats"> = {}) {
  return useQuery({ queryKey: qk.employer.stats(query), queryFn: () => unwrap(api.GET("/employer/stats", { params: { query } })) });
}

export function useEmployerMessages(query: QueryOf<"/employer/messages"> = {}) {
  return useQuery({ queryKey: qk.employer.messages(query), queryFn: () => unwrap(api.GET("/employer/messages", { params: { query } })) });
}

export function useSendEmployerMessage() {
  const invalidate = useInvalidateEmployer();
  return useMutation({ mutationFn: (body: BodyOf<"/employer/messages", "post">) => unwrap(api.POST("/employer/messages", { body })), onSuccess: invalidate });
}

export function useCreateSpecialRequest() {
  return useMutation({ mutationFn: (body: BodyOf<"/special-requests", "post">) => unwrap(api.POST("/special-requests", { body })) });
}

export function useSendFeedback() {
  return useMutation({ mutationFn: (body: BodyOf<"/feedback", "post">) => unwrap(api.POST("/feedback", { body })) });
}
