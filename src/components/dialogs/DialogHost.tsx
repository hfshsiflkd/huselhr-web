"use client";
import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth/context";
import { useToast } from "@/components/ui/Toast";
import { parseIdSlug } from "@/lib/jobs/view";
import { closeDialog, selectedDialog } from "./navigation";
import { Register, Quick } from "./Registration";
import { Apply, Report, Share } from "./JobDialogs";
import { Help, Alert } from "./OtherDialogs";

export function DialogHost() {
  const path = usePathname();
  const params = useSearchParams();
  const dialog = selectedDialog(params);
  const id = path.startsWith("/jobs/") ? parseIdSlug(path.slice(6))?.id : null;
  const auth = useAuth();
  const toast = useToast();
  useEffect(() => {
    if (dialog) toast.dismiss();
  }, [dialog, toast]);
  const needsSeeker = dialog === "apply" || dialog === "alert";
  const login = auth?.login;
  const ready = auth?.ready;
  const user = auth?.user;
  useEffect(() => {
    if (!needsSeeker || !login || !ready) return;
    if (user) {
      if (user.role !== "seeker") {
        closeDialog();
        toast.show({ text: "Ажил горилогчоор нэвтэрнэ үү.", tone: "error" });
      }
      return;
    }
    let mounted = true;
    void login().then((me) => {
      if (mounted && !me) closeDialog();
    });
    return () => {
      mounted = false;
    };
  }, [needsSeeker, login, ready, user, toast]);

  if (needsSeeker && user?.role !== "seeker") return null;
  switch (dialog) {
    case "register":
      return <Register />;
    case "quick":
      return <Quick />;
    case "help":
      return <Help />;
    case "share":
      return <Share path={path} />;
    case "report":
      return id ? <Report key={id} id={id} /> : null;
    case "alert":
      return user ? <Alert user={user} /> : null;
    case "apply":
      return id && user ? user.profileKind ? <Apply key={id} id={id} /> : <Register applying /> : null;
    default:
      return null;
  }
}
