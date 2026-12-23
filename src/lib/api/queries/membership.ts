import { useQuery, useQueryClient, useMutation, useMutationState } from "@tanstack/react-query";
import { api, unwrap } from "../client";
import { qk } from "./keys";

type Kind = "saved" | "follows";

async function ids(kind: Kind) {
  const result = new Set<string>();
  for (let page = 1; ; page++) {
    const params = { query: { page, pageSize: 50 } };
    const data =
      kind === "saved"
        ? await unwrap(api.GET("/me/saved", { params }))
        : await unwrap(api.GET("/me/follows", { params }));
    for (const item of data.items) result.add("job" in item ? item.job.id : item.company.id);
    if (!data.items.length || page * data.pageSize >= data.total) return result;
  }
}

/**
 * Карт ба наалттай товч нэг төлөвтэй. Хүлээгдэж буй өөрчлөлтийг зөвхөн хариу иртэл харуулна.
 * Жагсаалт ачаалж дуусаагүй байхад дарсан бол хүсэлт жагсаалтыг хүлээгээд явна (`waiting`), даралт алдагдахгүй.
 * `known`: хуудасны өгөгдөлтэй хамт ирсэн төлөв (`viewer.saved`). Жагсаалт иртэл хүчинтэй, үгүй бол хадгалсан зарыг
 * хасах гэсэн даралт дахин хадгалах байсан.
 */
export function useMembership(kind: Kind, id: string, enabled: boolean, known = false) {
  const client = useQueryClient();
  const queryKey = [...qk.me.all, kind, "ids"];
  const mutationKey = [...queryKey, id];
  const query = useQuery({ queryKey, queryFn: () => ids(kind), enabled });
  const pending = useMutationState({
    filters: { mutationKey, status: "pending" },
    select: (mutation) => mutation.state.variables as boolean,
  });
  const toggle = useMutation({
    mutationKey,
    mutationFn: async (on: boolean) => {
      // Жагсаалт ачаалагдахгүй байсан ч өөрчлөлтийг өөрийг нь оролдоно.
      await client.ensureQueryData({ queryKey, queryFn: () => ids(kind) }).catch(() => undefined);
      if (kind === "saved") {
        const params = { path: { jobId: id } };
        return on
          ? unwrap(api.PUT("/me/saved/{jobId}", { params }))
          : unwrap(api.DELETE("/me/saved/{jobId}", { params }));
      }
      const params = { path: { companyId: id } };
      return on
        ? unwrap(api.PUT("/me/follows/{companyId}", { params }))
        : unwrap(api.DELETE("/me/follows/{companyId}", { params }));
    },
    onSuccess: async (_, on) => {
      await client.cancelQueries({ queryKey });
      client.setQueryData<Set<string>>(queryKey, (prev) => {
        const next = new Set(prev);
        if (on) next.add(id);
        else next.delete(id);
        return next;
      });
      void client.invalidateQueries({ queryKey: [...qk.me.all, kind] });
      void client.invalidateQueries({ queryKey: qk.me.session() });
      void client.invalidateQueries({ queryKey: kind === "saved" ? qk.jobs.detail(id) : qk.companies.all });
    },
  });
  const waiting = pending.length > 0 && query.isLoading;
  return {
    active: (waiting ? undefined : pending.at(-1)) ?? query.data?.has(id) ?? known,
    busy: pending.length > 0,
    waiting,
    toggle: toggle.mutate,
  };
}
