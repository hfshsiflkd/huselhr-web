"use client";
import { LockKeyhole } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { SystemPage } from "@/components/layout/SystemPage";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { openDialog } from "@/components/dialogs/Actions";
import { landing, routeRole, safeNext } from "@/lib/auth/redirect";
import { useAuth } from "./context";

export function LoginPage() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const employer = (next && routeRole(next) === "employer") || params.get("role") === "employer";
  const router = useRouter();
  const auth = useAuth();
  async function enter() {
    const user = auth?.user ?? (await auth?.login(employer ? "employer" : "seeker"));
    if (!user) return;
    if (!next && user.role === "seeker" && !user.profileKind) router.replace("/?register=1");
    else router.replace(next ? landing(next, user.role) : "/");
  }
  return (
    <SystemPage>
      <EmptyState
        icon={LockKeyhole}
        headingLevel={1}
        title="Нэвтэрнэ үү"
        text={`Энэ хуудсыг харахын тулд ${employer ? "ажил олгогчоор" : "ажил горилогчоор"} нэвтэрнэ үү. Нэвтэрсний дараа энэ хуудас руу буцаана.`}
      >
        {employer ? (
          <ButtonLink href="/employers" variant="sec">
            Бүртгүүлэх
          </ButtonLink>
        ) : (
          <Button variant="sec" onClick={openDialog("register")}>
            Бүртгүүлэх
          </Button>
        )}
        <Button onClick={enter}>Нэвтрэх</Button>
      </EmptyState>
    </SystemPage>
  );
}
