/** Ажил олгогч: бүртгэл, байгууллага, зар, өргөдөл, горилогчийн сан, статистик, мессеж, тусгай хүсэлт, санал хүсэлт. */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "../errors";
import { applicationStatus, withStage } from "@/lib/employer/candidate";
import { api, downloadFile, saveBlob, unwrap, uploadFile, type DownloadPath } from "../client";
import type { EmployerApplicationPage } from "../schema";
import { qk } from "./keys";
import type { BodyOf, QueryOf } from "./types";

/** Realtime суваг байхгүй тул мессежийг 30 секунд тутам дахин асууна (хуудас харагдаж байхад). */
const MESSAGES_POLL_MS = 30_000;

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

/** `id` null бол (шинэ зар) хүсэлт илгээхгүй. Маягт бөглөж байхад дахин ачаалахгүй. */
export function useEmployerJob(id: string | null) {
  return useQuery({
    queryKey: qk.employer.job(id ?? ""),
    queryFn: () => unwrap(api.GET("/employer/jobs/{id}", { params: { path: { id: id ?? "" } } })),
    enabled: id !== null,
    refetchOnWindowFocus: false,
    retry: (count, error) => !(error instanceof ApiError && error.status < 500) && count < 2,
  });
}

/** Зарын тоо толгойн табд (`/me`), жагсаалт нийтийн хуудсанд харагддаг тул хамт шинэчилнэ. */
function useInvalidateJobs() {
  const client = useQueryClient();
  return () => {
    for (const queryKey of [qk.employer.all, qk.jobs.all, qk.me.session()]) void client.invalidateQueries({ queryKey });
  };
}

export function useCreateEmployerJob() {
  const invalidate = useInvalidateJobs();
  return useMutation({ mutationFn: (body: BodyOf<"/employer/jobs", "post">) => unwrap(api.POST("/employer/jobs", { body })), onSuccess: invalidate });
}

export function useDeleteEmployerJobDraft() {
  const invalidate = useInvalidateJobs();
  return useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE("/employer/jobs/{id}", { params: { path: { id } } })),
    onSuccess: invalidate,
  });
}

export function useUpdateEmployerJob() {
  const invalidate = useInvalidateJobs();
  return useMutation({ mutationFn: ({ id, body }: { id: string; body: BodyOf<"/employer/jobs/{id}", "put"> }) => unwrap(api.PUT("/employer/jobs/{id}", { params: { path: { id } }, body })), onSuccess: invalidate });
}

export function useUpdateEmployerJobStatus() {
  const invalidate = useInvalidateJobs();
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string } & BodyOf<"/employer/jobs/{id}/status", "patch">) => unwrap(api.PATCH("/employer/jobs/{id}/status", { params: { path: { id } }, body })),
    onSuccess: invalidate,
  });
}

export function useEmployerApplications(query: QueryOf<"/employer/applications"> = {}) {
  return useQuery({
    queryKey: qk.employer.applications(query),
    queryFn: () => unwrap(api.GET("/employer/applications", { params: { query } })),
    placeholderData: keepPreviousData,
  });
}

/** Шат, ярилцлага, дотоод тэмдэглэл. Шат жагсаалтад шууд (optimistic) солигдож, алдаа гарвал буцна. */
export function useUpdateEmployerApplication() {
  const client = useQueryClient();
  const queryKey = qk.employer.applicationLists;
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string } & BodyOf<"/employer/applications/{id}", "patch">) => unwrap(api.PATCH("/employer/applications/{id}", { params: { path: { id } }, body })),
    onMutate: async ({ id, status }) => {
      if (!status) return undefined;
      await client.cancelQueries({ queryKey });
      const lists = client.getQueriesData<EmployerApplicationPage>({ queryKey });
      const previous = lists.map(([, page]) => applicationStatus(page, id)).find(Boolean);
      client.setQueriesData<EmployerApplicationPage>({ queryKey }, (page) => page && withStage(page, id, status));
      return { previous };
    },
    onError: (_error, { id, status }, context) => {
      const previous = context?.previous;
      if (!previous) return;
      // Энэ хооронд өөр шат сонгосон бол түүнийг дарахгүй.
      client.setQueriesData<EmployerApplicationPage>({ queryKey }, (page) => (page && applicationStatus(page, id) === status ? withStage(page, id, previous) : page));
    },
    onSettled: (_data, _error, { status }) => {
      void client.invalidateQueries({ queryKey });
      if (!status) return;
      void client.invalidateQueries({ queryKey: ["employer", "stats"] });
      void client.invalidateQueries({ queryKey: qk.me.session() });
    },
  });
}

/** «CSV татах»: жагсаалттай ижил шүүлт. */
export function useExportApplications() {
  return useMutation({
    mutationFn: async (query: QueryOf<"/employer/applications/export">) => saveBlob(await unwrap(api.GET("/employer/applications/export", { params: { query }, parseAs: "blob" })), "urgudul.csv"),
  });
}

/** Горилогчийн CV. Зөвхөн холбоо барих мэдээлэл нээлттэй үед (үгүй бол 403). */
export function useDownloadCv() {
  return useMutation({
    mutationFn: async ({ id, format }: { id: string; format: string }) => saveBlob(await unwrap(api.GET("/employer/candidates/{id}/cv", { params: { path: { id } }, parseAs: "blob" })), `cv.${format}`),
  });
}

export function useCandidates(query: QueryOf<"/employer/candidates"> = {}) {
  return useQuery({
    queryKey: qk.employer.candidates(query),
    queryFn: () => unwrap(api.GET("/employer/candidates", { params: { query } })),
    placeholderData: keepPreviousData,
    retry: (count, error) => !(error instanceof ApiError && error.status < 500) && count < 2,
  });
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
  return useQuery({
    queryKey: qk.employer.stats(query),
    queryFn: () => unwrap(api.GET("/employer/stats", { params: { query } })),
    placeholderData: keepPreviousData,
  });
}

export function useEmployerMessages(query: QueryOf<"/employer/messages"> = {}) {
  return useQuery({
    queryKey: qk.employer.messages(query),
    queryFn: () => unwrap(api.GET("/employer/messages", { params: { query } })),
    refetchInterval: MESSAGES_POLL_MS,
    placeholderData: keepPreviousData,
  });
}

/** Мессежийг уншсан болгож, самбарын табын тоог арилгана. */
export function useMarkMessagesRead() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => unwrap(api.POST("/employer/messages/read")),
    onSuccess: () => void client.invalidateQueries({ queryKey: qk.me.session() }),
  });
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
