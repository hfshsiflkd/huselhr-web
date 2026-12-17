"use client";

import type { ComponentPropsWithRef } from "react";
import { Menu } from "lucide-react";
import { Icon } from "@/components/ui/Icon";
import styles from "./TabBar.module.css";

/** D-001: доод цэсний 5 дахь «Цэс». MenuSheet-ийн trigger (Radix Slot нь aria-expanded, onClick-ийг дамжуулна). */
export function TabBarMenuButton(props: Omit<ComponentPropsWithRef<"button">, "className" | "children">) {
  return (
    <button type="button" {...props} className={styles.item}>
      <Icon icon={Menu} size={20} />
      <span>Цэс</span>
    </button>
  );
}
