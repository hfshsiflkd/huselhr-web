/** Нэвтрэлт: OTP, session, гарах. Session cookie-г browser хадгална (httpOnly), энд токен байхгүй. */
import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "../client";
import { ApiError } from "../errors";
import { qk } from "./keys";
import type { BodyOf } from "./types";

/** Нэвтрээгүй бол `null`: cookie байхгүй үед BFF 204, хугацаа дууссан бол backend 401 өгнө. */
export const sessionQuery = queryOptions({
  queryKey: qk.me.session(),
  queryFn: async () => {
    try {
      return (await unwrap(api.GET("/me"))) ?? null;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null;
      throw error;
    }
  },
});

export const useSession = () => useQuery(sessionQuery);

export const useMe = useSession;

export function useRequestOtp() {
  return useMutation({
    gcTime: 0,
    mutationFn: (body: BodyOf<"/auth/otp/request", "post">) => unwrap(api.POST("/auth/otp/request", { body })),
  });
}

export function useVerifyOtp() {
  const client = useQueryClient();
  return useMutation({
    gcTime: 0,
    mutationFn: (body: BodyOf<"/auth/otp/verify", "post">) => unwrap(api.POST("/auth/otp/verify", { body })),
    onSuccess: (session) => {
      client.setQueryData(qk.me.session(), session.user);
      void client.invalidateQueries({
        predicate: (query) => ["jobs", "companies"].includes(String(query.queryKey[0])),
      });
    },
  });
}

export function useLogout() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => unwrap(api.POST("/auth/logout")),
    onSuccess: () => {
      client.removeQueries({ queryKey: qk.me.all });
      client.setQueryData(qk.me.session(), null);
      client.removeQueries({ queryKey: qk.employer.all });
      client.removeQueries({ queryKey: qk.admin.all });
    },
  });
}
