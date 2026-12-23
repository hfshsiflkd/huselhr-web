"use client";
import { Pencil } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { useMatchingJobs } from "@/lib/api/queries/seeker";
import { Jobs, PanelState, missingProfile } from "./shared";
import { List, Empty, Pager, usePaging } from "@/components/dashboard/List";
export function Matches() {
  const { params, setPage } = usePaging();
  const query = useMatchingJobs(params);
  const data = query.data;
  if (!data)
    return (
      <PanelState
        loading={query.isPending}
        retry={() => query.refetch()}
        empty={missingProfile(query.error) ? "Анкет үүсгээгүй байна" : undefined}
      />
    );
  return (
    <List
      title="Танд тохирох зар"
      description={
        <>
          {data.basis.profession?.label ?? "Бүх ажил"} · {data.basis.location?.label ?? "Бүх байршил"} · {data.total}{" "}
          зар тохирлоо
        </>
      }
      actions={
        <ButtonLink icon={Pencil} href="/me/anket" variant="sec" size="sm">
          Анкет засах
        </ButtonLink>
      }
    >
      {data.items.length ? (
        <Jobs items={data.items} now={query.dataUpdatedAt} />
      ) : (
        <Empty title="Танд тохирох зар алга" />
      )}
      <Pager data={data} go={setPage} />
    </List>
  );
}
