"use client";
import type { ReactNode } from "react";
import { useAuth } from "@/components/auth/context";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { PanelLoading } from "@/components/dashboard/PanelState";
import { companyInitials } from "@/components/ui/CompanyLogo";
import { Tag, type TagTone } from "@/components/ui/Tag";
import type { EmployerOrg } from "@/lib/api/schema";
import { employerSections } from "./nav";

export const VERIFICATION: Record<EmployerOrg["verificationStatus"], { tone: TagTone; label: string }> = {
  verified: { tone: "ok", label: "Баталгаажсан" },
  pending: { tone: "warn", label: "Хүлээгдэж буй" },
  rejected: { tone: "bad", label: "Татгалзсан" },
};

export function EmployerDashboard({ children }: { children: ReactNode }) {
  const user = useAuth()?.user;
  if (user?.role !== "employer" || !user.org) return <PanelLoading title="Ажил олгогчийн самбар" />;
  const { org } = user;
  const status = VERIFICATION[org.verificationStatus];
  return (
    <DashboardShell
      key={user.id}
      label="Ажил олгогчийн самбар"
      items={employerSections(user.counts)}
      visibleCount={5}
      who={{
        name: org.name,
        initials: companyInitials(org.name),
        square: true,
        detail: <>Регистр {org.registerNumber}</>,
        tag: (
          <Tag tone={status.tone} size="sm">
            {status.label}
          </Tag>
        ),
      }}
    >
      {children}
    </DashboardShell>
  );
}
