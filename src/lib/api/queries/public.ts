/** Нийтийн өгөгдөл: ангилал, зар, байгууллага. */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "../client";
import { qk } from "./keys";
import type { BodyOf, QueryOf } from "./types";

export function useTaxonomies() {
  return useQuery({ queryKey: qk.taxonomies, queryFn: () => unwrap(api.GET("/taxonomies")), staleTime: 60 * 60_000 });
}

export function useJobs(query: QueryOf<"/jobs"> = {}) {
  return useQuery({ queryKey: qk.jobs.list(query), queryFn: () => unwrap(api.GET("/jobs", { params: { query } })) });
}

export function useJob(id: string) {
  return useQuery({ queryKey: qk.jobs.detail(id), queryFn: () => unwrap(api.GET("/jobs/{id}", { params: { path: { id } } })) });
}

export function useSimilarJobs(id: string) {
  return useQuery({ queryKey: qk.jobs.similar(id), queryFn: () => unwrap(api.GET("/jobs/{id}/similar", { params: { path: { id } } })) });
}

export function useReportJob(id: string) {
  return useMutation({
    mutationFn: (body: BodyOf<"/jobs/{id}/reports", "post">) => unwrap(api.POST("/jobs/{id}/reports", { params: { path: { id } }, body })),
  });
}

export function useApplyToJob(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: BodyOf<"/jobs/{id}/applications", "post">) => unwrap(api.POST("/jobs/{id}/applications", { params: { path: { id } }, body })),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: qk.jobs.detail(id) });
      void client.invalidateQueries({ queryKey: qk.me.all });
    },
  });
}

export function useFeaturedCompanies() {
  return useQuery({ queryKey: qk.companies.featured(), queryFn: () => unwrap(api.GET("/companies/featured")) });
}

export function useCompany(slug: string) {
  return useQuery({ queryKey: qk.companies.detail(slug), queryFn: () => unwrap(api.GET("/companies/{slug}", { params: { path: { slug } } })) });
}
