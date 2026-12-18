"use client";
import { LockKeyhole } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { SystemPage } from "@/components/layout/SystemPage";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { registerHref } from "@/config/nav";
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
    if (user) router.replace(next ? landing(next, user.role) : "/");
  }
  return (
    <SystemPage>
      <EmptyState
        icon={LockKeyhole}
        headingLevel={1}
        title="Нэвтэрнэ үү"
        text={`Энэ хуудсыг харахын тулд ${employer ? "ажил олгогчоор" : "ажил горилогчоор"} нэвтэрнэ үү. Нэвтэрсний дараа энэ хуудас руу буцаана.`}
      >
        <ButtonLink href={employer ? "/employers" : registerHref} variant="sec">
          Бүртгүүлэх
        </ButtonLink>
        <Button onClick={enter}>Нэвтрэх</Button>
      </EmptyState>
    </SystemPage>
  );
}
