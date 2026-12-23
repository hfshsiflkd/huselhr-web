"use client";
import { Download, FileText, Trash2 } from "lucide-react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ToggleControl } from "@/components/ui/Toggle";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { OtpInput, OtpResend } from "@/components/ui/OtpInput";
import { useToast } from "@/components/ui/Toast";
import { useProfile, useUpdateProfile, useDeleteProfile, useDeletionCode } from "@/lib/api/queries/seeker";
import { formatDateTime } from "@/lib/format/date";
import { ApiError } from "@/lib/api/errors";
import type { Profile } from "@/lib/api/schema";
import { PanelState, missingProfile } from "./shared";
import { ProfileActions, statusLabel } from "./ProfileActions";
import s from "@/components/dashboard/Panel.module.css";

const preferences = [
  ["sms", "SMS мэдэгдэл", "Ярилцлагын санал, өргөдлийн хариу"],
  ["email", "Имэйл мэдэгдэл", "Зарын мэдэгдэл, 7 хоногийн тойм"],
  ["associationNews", "Холбооны мэдээлэл", "Сургалт, арга хэмжээний мэдээлэл"],
] as const;
const consequences =
  "Анкет, илгээсэн өргөдөл, хадгалсан зар бүгд устана. Хөдөлмөр зуучлалын бүртгэлийг хуулийн дагуу архивт хадгална. Энэ үйлдлийг буцаах боломжгүй.";
function download(profile: Profile) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(profile, null, 2)], { type: "application/json" }));
  a.download = "anket.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 0);
}
export function Settings() {
  const { data: p, error, isPending, refetch } = useProfile();
  const update = useUpdateProfile();
  const toast = useToast();
  if (!p && !missingProfile(error)) return <PanelState loading={isPending} retry={() => refetch()} />;
  return (
    <>
      {p ? (
        <>
          <section className={"hr-card " + s.pad}>
            <h1 className="section-title">Мэдэгдлийн тохиргоо</h1>
            <div className={s.mt12}>
              {preferences.map(([key, label, hint]) => (
                <div className={s.preference} key={key}>
                  <div>
                    <div className="body-strong">{label}</div>
                    <div className={"small " + s.muted}>{hint}</div>
                  </div>
                  <ToggleControl
                    label={label}
                    checked={p.notificationPrefs[key]}
                    disabled={update.isPending}
                    onCheckedChange={(value) =>
                      update.mutate(
                        { notificationPrefs: { ...p.notificationPrefs, [key]: value } },
                        {
                          onError: () =>
                            toast.show({ text: "Тохиргоо хадгалагдсангүй. Дахин оролдоно уу.", tone: "error" }),
                        },
                      )
                    }
                  />
                </div>
              ))}
            </div>
          </section>
          <section className={"hr-card " + s.pad}>
            <h2 className="section-title">Хувийн мэдээлэл</h2>
            <p className={"body " + s.ink + " " + s.mt8}>Өөрийн мэдээллийг татаж авах, зөвшөөрлөө харах.</p>
            <dl className={"body " + s.kv + " " + s.mt12}>
              <dt>Зөвшөөрсөн гэрээ</dt>
              <dd>
                {p.consent.contractCode} · {formatDateTime(p.consent.acceptedAt)}
              </dd>
              <dt>Горилогчийн сан</dt>
              <dd>{p.poolConsent && p.status === "active" ? "Харагдана" : "Харагдахгүй"}</dd>
            </dl>
            <div className={s.actions}>
              <Button icon={Download} size="sm" variant="sec" onClick={() => download(p)}>
                Мэдээллээ татаж авах
              </Button>
              <ButtonLink icon={FileText} size="sm" variant="ghost" href="/contracts#seeker">
                Гэрээг үзэх
              </ButtonLink>
            </div>
          </section>
          <section className={"hr-card " + s.pad}>
            <h2 className="section-title">Анкетын төлөв: {statusLabel(p)}</h2>
            <p className={"body " + s.ink + " " + s.mt8}>
              Идэвхгүй болгосон анкет ажил олгогчдод харагдахгүй, архивт хадгалагдана. Хүссэн үедээ сэргээж болно.
            </p>
            <ProfileActions profile={p} />
          </section>
        </>
      ) : (
        <PanelState empty="Анкет үүсгээгүй байна" />
      )}
      <section className={"hr-card " + s.pad + " " + s.danger}>
        <h2 className="section-title">Бүртгэл устгах</h2>
        <p className={"body " + s.ink + " " + s.mt8}>{consequences}</p>
        <div className={s.actions}>
          <DeleteAccount />
        </div>
      </section>
    </>
  );
}
function DeleteAccount() {
  const client = useQueryClient();
  const send = useDeletionCode();
  const remove = useDeleteProfile();
  const [code, setCode] = useState("");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const busy = send.isPending || remove.isPending;
  const challenge = send.data;
  function showError(e: Error) {
    setError(e instanceof ApiError ? e.message : "Алдаа гарлаа. Дахин оролдоно уу.");
  }
  function request() {
    setCode("");
    setError("");
    send.mutate(undefined, { onError: showError });
  }
  function close() {
    if (remove.isSuccess) {
      window.location.replace("/");
      return;
    }
    if (!busy) {
      setOpen(false);
      setCode("");
      setError("");
    }
  }
  function confirm() {
    if (!challenge || code.length !== challenge.codeLength || busy) return;
    remove.mutate(code, {
      onSuccess: () => {
        setCode("");
        client.clear();
      },
      onError: (e) => {
        showError(e);
        setCode("");
      },
    });
  }
  return (
    <Dialog.Root open={open} onOpenChange={(value) => (value ? setOpen(true) : close())}>
      <Dialog.Trigger asChild>
        <Button icon={Trash2} variant="danger">
          Бүртгэлээ устгах
        </Button>
      </Dialog.Trigger>
      <Dialog.Content title={remove.isSuccess ? "Бүртгэл устгагдлаа" : "Бүртгэл устгах"}>
        {remove.isSuccess ? (
          <>
            <Dialog.Body>
              <p role="status">Таны бүртгэлийг амжилттай устгалаа.</p>
            </Dialog.Body>
            <Dialog.Footer>
              <Button onClick={close}>Нүүр хуудас</Button>
            </Dialog.Footer>
          </>
        ) : (
          <>
            <Dialog.Body>
              <div className={s.stack}>
                <p className="body">{consequences}</p>
                {challenge && (
                  <>
                    <p className="body">{challenge.maskedPhone} дугаарт баталгаажуулах код илгээлээ.</p>
                    <OtpInput
                      length={challenge.codeLength}
                      value={code}
                      readOnly={busy}
                      error={error}
                      onChange={(e) => {
                        setCode(e.target.value);
                        setError("");
                      }}
                    />
                    <OtpResend key={send.submittedAt} seconds={challenge.resendIn} onResend={request} disabled={busy} />
                  </>
                )}
                {!challenge && error && (
                  <p className="hr-error-text" role="alert">
                    {error}
                  </p>
                )}
              </div>
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="sec" disabled={busy} onClick={close}>
                Болих
              </Button>
              {challenge ? (
                <Button
                  variant="danger"
                  disabled={send.isPending || code.length !== challenge.codeLength}
                  loading={remove.isPending}
                  onClick={confirm}
                >
                  Бүртгэлээ устгах
                </Button>
              ) : (
                <Button variant="danger" loading={send.isPending} onClick={request}>
                  Баталгаажуулах код авах
                </Button>
              )}
            </Dialog.Footer>
          </>
        )}
      </Dialog.Content>
    </Dialog.Root>
  );
}
