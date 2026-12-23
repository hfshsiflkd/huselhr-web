"use client";
import Link from "next/link";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Follow } from "@/components/dialogs/SaveFollow";
import { useSavedJobs, useFollowedCompanies } from "@/lib/api/queries/seeker";
import { usePendingRemovals } from "@/lib/api/queries/removal";
import { companyPath } from "@/lib/jobs/view";
import { List, Empty, Pager, usePaging } from "@/components/dashboard/List";
import { PanelState, Jobs } from "./shared";
import s from "@/components/dashboard/Panel.module.css";

export function Saved() {
  const jobs = usePaging();
  const companies = usePaging();
  const saved = useSavedJobs(jobs.params);
  const followed = useFollowedCompanies(companies.params);
  const pending = usePendingRemovals("saved");
  if (!saved.data || !followed.data)
    return (
      <PanelState
        loading={saved.isPending || followed.isPending}
        retry={() => {
          void saved.refetch();
          void followed.refetch();
        }}
      />
    );
  const items = saved.data.items.filter((item) => !pending.includes(item.job.id));
  const total = saved.data.total - (saved.data.items.length - items.length);
  return (
    <>
      <List title="Хадгалсан зар" description={total + " зар · Хаагдсан зар 30 хоногийн дараа жагсаалтаас хасагдана."}>
        {items.length ? (
          <Jobs items={items.map((row) => row.job)} now={saved.dataUpdatedAt} />
        ) : (
          <Empty title="Хадгалсан зар алга" />
        )}
        <Pager data={saved.data} go={jobs.setPage} />
      </List>
      <section className={"hr-card " + s.pad}>
        <h2 className="section-title">Дагасан байгууллага</h2>
        {followed.data.items.length ? (
          followed.data.items.map(({ company }) => (
            <div className={"hr-company hr-company--rail " + s.company} key={company.id}>
              <CompanyLogo name={company.name} src={company.logoUrl} size={40} decorative />
              <div className="hr-company__body">
                <Link href={companyPath(company)} className="hr-company__name">
                  {company.name}
                </Link>
                <div className="hr-company__meta">{company.openJobsCount} нээлттэй зар · Шинэ зар гарвал мэдэгдэнэ</div>
              </div>
              <Follow withIcon following id={company.id} />
            </div>
          ))
        ) : (
          <Empty title="Дагасан байгууллага алга" filtered />
        )}
        <Pager data={followed.data} go={companies.setPage} />
      </section>
    </>
  );
}
