"use client";
import { Bell, Flag, MessageCircle, Share2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { changeDialog, type WindowName } from "./navigation";

export function openDialog(name: WindowName) {
  return (event: { currentTarget: HTMLElement }) => changeDialog(name, event.currentTarget);
}

export function ApplyButton({ sticky = false }: { sticky?: boolean }) {
  return (
    <Button variant="cta" block={sticky} size={sticky ? "md" : "lg"} onClick={openDialog("apply")}>
      Анкет илгээх
    </Button>
  );
}
export function ShareButton() {
  return <IconButton icon={Share2} label="Хуваалцах" onClick={openDialog("share")} />;
}
export function ReportButton() {
  return (
    <Button variant="ghost" icon={Flag} onClick={openDialog("report")}>
      Сэжигтэй зар мэдээлэх
    </Button>
  );
}
export function HelpButton() {
  return (
    <Button variant="sec" icon={MessageCircle} onClick={openDialog("help")}>
      Санал хүсэлт илгээх
    </Button>
  );
}
export function AlertPrimaryButton() {
  return (
    <Button icon={Bell} onClick={openDialog("alert")}>
      Зарын мэдэгдэл авах
    </Button>
  );
}
export function RegisterButton({ small = false }: { small?: boolean }) {
  return (
    <Button block={!small} size={small ? "sm" : "md"} variant={small ? "sec" : "pri"} onClick={openDialog("register")}>
      {small ? "Бүртгүүлэх" : "Товч бүртгүүлэх"}
    </Button>
  );
}
