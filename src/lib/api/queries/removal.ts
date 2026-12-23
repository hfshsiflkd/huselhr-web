import { useMutation, useMutationState, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "../client";
import type { Me } from "../schema";
import { qk } from "./keys";

type Kind = "saved" | "alerts";
interface Removal {
  id: string;
  decision: Promise<boolean>;
}

/** Хариу хүлээх хугацаанд мөрийг нууж, эх жагсаалтыг хэвээр хадгална.
 * Цуцлах, алдаа гарах үед бүх cache-г буцааж бусад өөрчлөлтийг дарахгүй. */
export function usePendingRemovals(kind: Kind) {
  return useMutationState({
    filters: { mutationKey: qk.me.removal(kind), status: "pending" },
    select: (m) => (m.state.variables as Removal).id,
  });
}
export function useRemove(kind: Kind, onError: () => void) {
  const client = useQueryClient();
  return useMutation({
    mutationKey: qk.me.removal(kind),
    mutationFn: async ({ id, decision }: Removal) => {
      const account = client.getQueryData<Me>(qk.me.session())?.id;
      if (!account || !(await decision) || account !== client.getQueryData<Me>(qk.me.session())?.id) return;
      if (kind === "saved") await unwrap(api.DELETE("/me/saved/{jobId}", { params: { path: { jobId: id } } }));
      else await unwrap(api.DELETE("/me/alerts/{id}", { params: { path: { id } } }));
      await Promise.all([
        client.invalidateQueries({ queryKey: [...qk.me.all, kind] }),
        client.invalidateQueries({ queryKey: qk.me.session() }),
        kind === "saved" && client.invalidateQueries({ queryKey: qk.jobs.detail(id) }),
      ]);
    },
    onError,
  });
}
