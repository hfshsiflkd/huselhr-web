/** Горилогч: анкет, өргөдөл, хадгалсан, дагасан, мэдэгдэл, санал. */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap, uploadFile } from "../client";
import { qk } from "./keys";
import type { BodyOf, QueryOf } from "./types";

function useInvalidateMe() {
  const client = useQueryClient();
  return () => void client.invalidateQueries({ queryKey: qk.me.all });
}

export function useProfile() {
  return useQuery({ queryKey: qk.me.profile(), queryFn: () => unwrap(api.GET("/me/profile")) });
}

export function useSaveProfile() {
  const invalidate = useInvalidateMe();
  return useMutation({ mutationFn: (body: BodyOf<"/me/profile", "put">) => unwrap(api.PUT("/me/profile", { body })), onSuccess: invalidate });
}

export function useUpdateProfile(){
 const client=useQueryClient();
 return useMutation({mutationFn:(body:BodyOf<"/me/profile","patch">)=>unwrap(api.PATCH("/me/profile",{body})),
  onSuccess:(data)=>{client.setQueryData(qk.me.profile(),data);void client.invalidateQueries({queryKey:qk.me.session()});void client.invalidateQueries({queryKey:["me","matches"]});}});
}

export function useDeletionCode(){
 return useMutation({mutationFn:()=>unwrap(api.POST("/me/profile/deletion-code"))});
}
export function useDeleteProfile() {
 return useMutation({gcTime:0,mutationFn:(code:string)=>unwrap(api.DELETE("/me/profile",{body:{code}}))});
}

export function useUpdateProfileStatus() {
  const invalidate = useInvalidateMe();
  return useMutation({ mutationFn: (body: BodyOf<"/me/profile/status", "patch">) => unwrap(api.PATCH("/me/profile/status", { body })), onSuccess: invalidate });
}

/** «Танд тохирох зар» (x-status: proposed). */
export function useMatchingJobs(query: QueryOf<"/me/matches"> = {}) {
  return useQuery({ queryKey: qk.me.matches(query), queryFn: () => unwrap(api.GET("/me/matches", { params: { query } })) });
}

/** CV байршуулах (multipart, x-status: proposed). Хэмжээ, форматыг `uploadLimits.cv`-ээр урьдчилан шалгана. */
export function useUploadCv(progress:(percent:number)=>void=()=>{}) {
  const invalidate = useInvalidateMe();
  return useMutation({gcTime:0,mutationFn:(file:File)=>uploadFile("/me/profile/cv",file,progress), onSuccess:invalidate});
}

export function useDeleteCv() {
  const invalidate = useInvalidateMe();
  return useMutation({ mutationFn: () => unwrap(api.DELETE("/me/profile/cv")), onSuccess: invalidate });
}

export function useMyApplications(query: QueryOf<"/me/applications"> = {}) {
  return useQuery({ queryKey: qk.me.applications(query), queryFn: () => unwrap(api.GET("/me/applications", { params: { query } })) });
}

export function useWithdrawApplication() {
  const invalidate = useInvalidateMe();
  return useMutation({ mutationFn: (id: string) => unwrap(api.DELETE("/me/applications/{id}", { params: { path: { id } } })), onSuccess: invalidate });
}

export function useSavedJobs(query: QueryOf<"/me/saved"> = {}) {
  return useQuery({ queryKey: qk.me.saved(query), queryFn: () => unwrap(api.GET("/me/saved", { params: { query } })) });
}

/** Хадгалах / хадгалснаас хасах. */
export function useToggleSavedJob() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ jobId, saved }: { jobId: string; saved: boolean }) =>
      saved ? unwrap(api.PUT("/me/saved/{jobId}", { params: { path: { jobId } } })) : unwrap(api.DELETE("/me/saved/{jobId}", { params: { path: { jobId } } })),
    onSuccess: (_data, { jobId }) => {
      void client.invalidateQueries({ queryKey: qk.me.all });
      void client.invalidateQueries({ queryKey: qk.jobs.detail(jobId) });
    },
  });
}

export function useFollowedCompanies(query: QueryOf<"/me/follows"> = {}) {
  return useQuery({ queryKey: qk.me.follows(query), queryFn: () => unwrap(api.GET("/me/follows", { params: { query } })) });
}

export function useToggleFollow() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ companyId, following }: { companyId: string; following: boolean }) =>
      following
        ? unwrap(api.PUT("/me/follows/{companyId}", { params: { path: { companyId } } }))
        : unwrap(api.DELETE("/me/follows/{companyId}", { params: { path: { companyId } } })),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: qk.me.all });
      void client.invalidateQueries({ queryKey: qk.companies.all });
    },
  });
}

export function useAlerts(query: QueryOf<"/me/alerts"> = {}) {
  return useQuery({ queryKey: qk.me.alerts(query), queryFn: () => unwrap(api.GET("/me/alerts", { params: { query } })) });
}

export function useCreateAlert() {
  const invalidate = useInvalidateMe();
  return useMutation({ mutationFn: (body: BodyOf<"/me/alerts", "post">) => unwrap(api.POST("/me/alerts", { body })), onSuccess: invalidate });
}

/** Асаах, унтраах, давтамж, суваг (x-status: proposed). */
export function useUpdateAlert() {
  const invalidate = useInvalidateMe();
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string } & BodyOf<"/me/alerts/{id}", "patch">) => unwrap(api.PATCH("/me/alerts/{id}", { params: { path: { id } }, body })),
    onSuccess: invalidate,
  });
}

export function useDeleteAlert() {
  const invalidate = useInvalidateMe();
  return useMutation({ mutationFn: (id: string) => unwrap(api.DELETE("/me/alerts/{id}", { params: { path: { id } } })), onSuccess: invalidate });
}

export function useNotifications(query: QueryOf<"/me/notifications"> = {}) {
  return useQuery({ queryKey: qk.me.notifications(query), queryFn: () => unwrap(api.GET("/me/notifications", { params: { query } })) });
}

export function useMarkNotificationsRead() {
  const invalidate = useInvalidateMe();
  return useMutation({ mutationFn: (body: BodyOf<"/me/notifications/read", "post">) => unwrap(api.POST("/me/notifications/read", { body })), onSuccess: invalidate });
}

export function useMyOffers(query: QueryOf<"/me/offers"> = {}) {
  return useQuery({ queryKey: qk.me.offers(query), queryFn: () => unwrap(api.GET("/me/offers", { params: { query } })) });
}

export function useAcceptOffer() {
  const invalidate = useInvalidateMe();
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string } & BodyOf<"/me/offers/{id}/accept", "post">) => unwrap(api.POST("/me/offers/{id}/accept", { params: { path: { id } }, body })),
    onSuccess: invalidate,
  });
}

export function useProposeTime() {
  const invalidate = useInvalidateMe();
  return useMutation({
    mutationFn: ({ id, slot }: { id: string } & BodyOf<"/me/offers/{id}/propose", "post">) =>
      unwrap(api.POST("/me/offers/{id}/propose", { params: { path: { id } }, body: { slot } })),
    onSuccess: invalidate,
  });
}

export function useDeclineOffer() {
  const invalidate = useInvalidateMe();
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string } & BodyOf<"/me/offers/{id}/decline", "post">) => unwrap(api.POST("/me/offers/{id}/decline", { params: { path: { id } }, body })),
    onSuccess: invalidate,
  });
}
