"use client";
import { createContext, useContext } from "react";
import { ButtonLink, type ButtonLinkProps } from "@/components/ui/Button";
import type { Me, OtpRequest } from "@/lib/api/schema";
import { loginHref } from "@/config/nav";

export type Audience = OtpRequest["audience"];
interface Auth {
  user: Me | null;
  active: boolean;
  ready?: boolean;
  login: (audience?: Audience) => Promise<Me | null>;
  logout: () => void;
}
export const AuthContext = createContext<Auth | null>(null);
export function useAuth() {
  return useContext(AuthContext);
}

export function LoginLink({
  audience = "seeker",
  onClick,
  ...props
}: Omit<ButtonLinkProps, "href" | "children"> & { audience?: Audience }) {
  const auth = useAuth();
  return (
    <ButtonLink
      {...props}
      href={audience === "employer" ? "/login?role=employer" : loginHref}
      onClick={(e) => {
        onClick?.(e);
        if (!auth || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        void auth.login(audience);
      }}
    >
      Нэвтрэх
    </ButtonLink>
  );
}
