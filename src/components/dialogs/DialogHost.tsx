"use client";
import dynamic from "next/dynamic";
import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth/context";
import { useToast } from "@/components/ui/Toast";
import { parseIdSlug } from "@/lib/jobs/view";
import { closeDialog, selectedDialog } from "./navigation";

// Цонхнууд (маягт, Zod) хуудасны анхны JS-д орохгүй. Хуудас ачаалж дуусмагц урьдчилан татна: нээхэд хүлээлгэхгүй,
// сүлжээ тасарсан ч нээгдэнэ.
const registration = () => import("./Registration");
const jobDialogs = () => import("./JobDialogs");
const otherDialogs = () => import("./OtherDialogs");
const Register = dynamic(() => registration().then((m) => m.Register), { ssr: false });
const Quick = dynamic(() => registration().then((m) => m.Quick), { ssr: false });
const Apply = dynamic(() => jobDialogs().then((m) => m.Apply), { ssr: false });
const Report = dynamic(() => jobDialogs().then((m) => m.Report), { ssr: false });
const Share = dynamic(() => jobDialogs().then((m) => m.Share), { ssr: false });
const Help = dynamic(() => otherDialogs().then((m) => m.Help), { ssr: false });
const Alert = dynamic(() => otherDialogs().then((m) => m.Alert), { ssr: false });

function preload() {
  // Татаж чадаагүй бол нээх үед дахин оролдоно.
  for (const load of [registration, jobDialogs, otherDialogs]) load().catch(() => {});
}

const PRELOAD_MS = 2000;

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
  useEffect(() => {
    const timer = setTimeout(preload, PRELOAD_MS);
    return () => clearTimeout(timer);
  }, []);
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
