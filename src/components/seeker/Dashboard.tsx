"use client";
import { type ReactNode } from "react";
import { useAuth } from "@/components/auth/context";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { getInitials } from "@/components/ui/CompanyLogo";
import { sections } from "./nav";
import { PanelState } from "./shared";

export function Dashboard({ children }: { children: ReactNode }) {
  const user = useAuth()?.user;
  if (user?.role !== "seeker") return <PanelState loading />;
  const name = user.name || "Ажил горилогч";
  return (
    <DashboardShell
      key={user.id}
      label="Миний самбар"
      items={sections(user.counts)}
      visibleCount={4}
      who={{
        name,
        initials: getInitials(name),
        detail: <>Ажил горилогч · {user.phoneMasked}</>,
        tag: user.profileKind && (
          <span className="hr-tag hr-tag--ok hr-tag--sm">{user.profileKind === "full" ? "Бүрэн анкет" : "Товч бүртгэл"}</span>
        ),
      }}
    >
      {children}
    </DashboardShell>
  );
}
