/** Нэвтрэлт: OTP, session, гарах. Session cookie-г browser хадгална (httpOnly), энд токен байхгүй. */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "../client";
import { ApiError } from "../errors";
import { qk } from "./keys";
import type { BodyOf } from "./types";

/** Нэвтрээгүй бол `null` (401-ийг алдаа гэж үзэхгүй). */
export function useMe() {
  return useQuery({
    queryKey: qk.me.session(),
    queryFn: async () => {
      try {
        return await unwrap(api.GET("/me"));
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null;
        throw error;
      }
    },
  });
}

export function useRequestOtp() {
  return useMutation({ mutationFn: (body: BodyOf<"/auth/otp/request", "post">) => unwrap(api.POST("/auth/otp/request", { body })) });
}

export function useVerifyOtp() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: BodyOf<"/auth/otp/verify", "post">) => unwrap(api.POST("/auth/otp/verify", { body })),
    onSuccess: (session) => {
      client.setQueryData(qk.me.session(), session.user);
      void client.invalidateQueries({ predicate: (query) => query.queryKey[0] !== "taxonomies" });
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
