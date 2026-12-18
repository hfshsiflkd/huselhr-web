"use client";
import { useState, type ReactNode } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Notice } from "@/components/ui/Notice";
import { ApiError } from "@/lib/api/errors";
import { closeDialog, restoreFocus } from "./navigation";

interface Props {
  title: string;
  children: ReactNode;
  submit: ReactNode;
  cancel?: boolean;
  busy?: boolean;
  dirty?: boolean;
  error?: unknown;
  size?: "lg" | "sheet";
}

export function Window({ title, children, submit, cancel = false, busy, dirty, error, size }: Props) {
  const [confirm, setConfirm] = useState(false);
  function close() {
    if (!busy) {
      if (dirty) setConfirm(true);
      else closeDialog();
    }
  }
  const Panel = size === "sheet" ? Sheet : Dialog;
  const parts = (
    <>
      <Panel.Body>
        {children}
        {error ? (
          <Notice role="alert" tone="bad">
            {error instanceof ApiError ? (Object.values(error.fields)[0] ?? error.message) : "Дахин оролдоно уу."}
          </Notice>
        ) : null}
      </Panel.Body>
      <Panel.Footer>
        {cancel && (
          <Button variant="sec" disabled={busy} onClick={close}>
            Болих
          </Button>
        )}
        {submit}
      </Panel.Footer>
    </>
  );
  return (
    <Panel.Root
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      {size === "sheet" ? (
        <Sheet.Content title={title} onCloseAutoFocus={restoreFocus}>
          {parts}
        </Sheet.Content>
      ) : (
        <Dialog.Content title={title} size={size} onCloseAutoFocus={restoreFocus}>
          {parts}
        </Dialog.Content>
      )}
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Маягтыг хаах уу?"
        description="Оруулсан мэдээлэл хадгалагдахгүй."
        confirmLabel="Хаах"
        onConfirm={closeDialog}
      />
    </Panel.Root>
  );
}
