"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Segmented } from "@/components/ui/Segmented";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { OtpInput, OtpResend } from "@/components/ui/OtpInput";
import { authConfig } from "@/config/auth";
import { contactInfo } from "@/config/legal";
import { registerHref } from "@/config/nav";
import { ApiError } from "@/lib/api/errors";
import { useRequestOtp, useVerifyOtp } from "@/lib/api/queries/auth";
import type { Me, OtpChallenge, OtpRequest } from "@/lib/api/schema";
import type { Audience } from "./context";
import styles from "./LoginDialog.module.css";

interface Props {
  audience: Audience;
  expired: boolean;
  origin: HTMLElement | null;
  finish: (user: Me | null) => void;
}

const choices = [
  { value: "seeker", label: "Ажил горилогч" },
  { value: "employer", label: "Ажил олгогч" },
] as const;
const expiredText = "Кодын хугацаа дууссан. Шинэ код авна уу.";

export function LoginDialog({ audience, expired, origin, finish }: Props) {
  const [session, setSession] = useState(expired);
  const [role, setRole] = useState(audience);
  const [value, setValue] = useState("");
  const [code, setCode] = useState("");
  const [challenge, setChallenge] = useState<(OtpChallenge & { sentAt: number }) | null>(null);
  const [error, setError] = useState("");
  const [locked, setLocked] = useState("");
  const [elapsed, setElapsed] = useState(false);
  const phone = useRef<HTMLInputElement>(null);
  const otp = useRef<HTMLInputElement>(null);
  const request = useRequestOtp();
  const verify = useVerifyOtp();
  const busy = request.isPending || verify.isPending;
  const employer = role === "employer";
  const length = challenge?.codeLength ?? authConfig.otp.codeLength;
  const target: OtpRequest = employer
    ? { audience: "employer", registerNumber: value }
    : { audience: "seeker", phone: value };
  const close = () => finish(null);
  useEffect(() => {
    if (!challenge) return;
    otp.current?.focus();
    const timer = setTimeout(() => {
      setElapsed(true);
      setCode("");
    }, challenge.expiresIn * 1000);
    return () => clearTimeout(timer);
  }, [challenge]);

  function changeRole(next: Audience) {
    setRole(next);
    setValue("");
    setError("");
    setChallenge(null);
    setCode("");
    setElapsed(false);
  }
  function failed(reason: unknown) {
    if (!(reason instanceof ApiError)) {
      setError("Дахин оролдоно уу.");
      return;
    }
    if (reason.is("OTP_LOCKED")) {
      setLocked(reason.message);
      return;
    }
    if (reason.is("OTP_EXPIRED")) {
      setElapsed(true);
      setCode("");
      return;
    }
    setError(
      reason.is("OTP_INVALID") && typeof reason.details.attemptsLeft === "number"
        ? "Код буруу байна. " + reason.details.attemptsLeft + " оролдлого үлдлээ."
        : reason.message,
    );
    if (challenge) otp.current?.select();
  }
  function send() {
    if (busy) return;
    if (value.length !== (employer ? 7 : 8)) {
      setError(employer ? "Регистрийн дугаар 7 оронтой байна." : "Утасны дугаар 8 оронтой байна.");
      phone.current?.focus();
      return;
    }
    setError("");
    request.mutate(target, {
      onError: failed,
      onSuccess: (data) => {
        setCode("");
        setElapsed(false);
        setChallenge({ ...data, sentAt: Date.now() });
      },
    });
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!challenge) return send();
    if (elapsed) return;
    if (code.length !== length) {
      setError("Код " + length + " оронтой байна.");
      otp.current?.focus();
      return;
    }
    verify.mutate({ ...target, code }, { onError: failed, onSuccess: ({ user }) => finish(user) });
  }
  const title = session ? "Нэвтрэлтийн хугацаа дууссан" : challenge || locked ? "Код оруулах" : "Нэвтрэх";
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open && !busy) close();
      }}
    >
      <Dialog.Content
        title={title}
        role={session ? "alertdialog" : "dialog"}
        closeLabel={session ? false : "Хаах"}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          if (origin?.isConnected) origin.focus();
        }}
      >
        {session ? (
          <>
            <Dialog.Body>
              <p className={`body ${styles.session}`}>
                Аюулгүй байдлын үүднээс таныг системээс гаргалаа. Бөглөж байсан маягт энэ хуудасны санах ойд
                хадгалагдсан.
              </p>
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="sec" onClick={close}>
                Болих
              </Button>
              <Button
                onClick={() => {
                  setSession(false);
                  requestAnimationFrame(() => phone.current?.focus());
                }}
              >
                Дахин нэвтрэх
              </Button>
            </Dialog.Footer>
          </>
        ) : locked ? (
          <>
            <Dialog.Body>
              <Notice title="Түр хаагдлаа" role="alert" iconSize={20}>
                {locked}
              </Notice>
              <p className={`small ${styles.contact}`}>
                Код ирэхгүй байна уу? Зуучлалын ажилтантай{" "}
                <Link href="/about?help=1" onClick={close}>
                  {contactInfo.phone}
                </Link>{" "}
                дугаараар холбогдоно уу.
              </p>
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="sec" block onClick={close}>
                Ойлголоо
              </Button>
            </Dialog.Footer>
          </>
        ) : (
          <>
            <Dialog.Body>
              <form id="hr-login" className={challenge ? styles.otp : undefined} onSubmit={submit} noValidate>
                {!challenge ? (
                  <div className={styles.login}>
                    <Segmented<Audience>
                      label="Хэрэглэгчийн төрөл"
                      options={choices}
                      value={role}
                      onValueChange={changeRole}
                      disabled={busy || expired}
                    />
                    <Input
                      ref={phone}
                      label={employer ? "Байгууллагын регистрийн дугаар" : "Утасны дугаар"}
                      inputMode="numeric"
                      autoComplete={employer ? "off" : "tel"}
                      value={value}
                      readOnly={busy}
                      onChange={(e) => {
                        setValue(e.target.value.replace(/\D/g, "").slice(0, employer ? 7 : 8));
                        setError("");
                      }}
                      placeholder={employer ? "7 оронтой" : "8 оронтой дугаар"}
                      error={error}
                      hint={
                        employer
                          ? "Код бүртгэлтэй утасны дугаарт (99•• ••33) очно."
                          : `Энэ дугаарт ${length} оронтой нэг удаагийн код илгээнэ.`
                      }
                    />
                    {!expired && (
                      <p className={`small ${styles.note}`}>
                        {employer ? "Байгууллага бүртгэлгүй юу? " : "Бүртгэлгүй юу? "}
                        <Link href={employer ? "/employers" : registerHref} onClick={close}>
                          {employer ? "Байгууллага бүртгүүлэх" : "Бүртгүүлэх"}
                        </Link>
                      </p>
                    )}
                  </div>
                ) : (
                  <>
                    {!error && !elapsed && (
                      <Notice tone="ok" title="Код илгээлээ" role="status" iconSize={20}>
                        {employer
                          ? `Код бүртгэлтэй ${challenge.maskedPhone} руу илгээлээ.`
                          : `${challenge.maskedPhone} дугаарт ${length} оронтой код илгээлээ.`}{" "}
                        Код {Math.ceil(challenge.expiresIn / 60)} минут хүчинтэй.
                      </Notice>
                    )}
                    <OtpInput
                      ref={otp}
                      length={length}
                      value={code}
                      onChange={(e) => {
                        setCode(e.target.value);
                        setError("");
                      }}
                      error={elapsed ? expiredText : error}
                      readOnly={busy || elapsed}
                    />
                    <OtpResend
                      key={elapsed ? "expired" : challenge.sentAt}
                      seconds={elapsed ? 0 : challenge.resendIn}
                      onResend={send}
                      disabled={busy}
                    />
                    <p className={`small ${styles.note}`}>
                      Дугаараа буруу оруулсан уу?{" "}
                      <button
                        className={styles.change}
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          changeRole(role);
                          requestAnimationFrame(() => phone.current?.focus());
                        }}
                      >
                        Дугаар солих
                      </button>{" "}
                      ·{" "}
                      <Link href="/about?help=1" onClick={close}>
                        Код ирэхгүй байна уу?
                      </Link>
                    </p>
                  </>
                )}
              </form>
            </Dialog.Body>
            <Dialog.Footer>
              <Button
                type="submit"
                form="hr-login"
                block
                loading={busy}
                disabled={elapsed}
                loadingText={verify.isPending ? "Шалгаж байна…" : "Илгээж байна…"}
              >
                {challenge ? "Нэвтрэх" : "Код авах"}
              </Button>
            </Dialog.Footer>
          </>
        )}
      </Dialog.Content>
    </Dialog.Root>
  );
}
