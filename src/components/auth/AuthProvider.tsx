"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { sessionQuery, useSession, useLogout } from "@/lib/api/queries/auth";
import { qk } from "@/lib/api/queries/keys";
import { onUnauthorized } from "@/lib/api/client";
import type { Me } from "@/lib/api/schema";
import { useToast } from "@/components/ui/Toast";
import { AuthContext, createSessionStore, type Audience } from "./context";
import { LoginDialog } from "./LoginDialog";

interface Pending {
  promise: Promise<Me | null>;
  resolve: (user: Me | null) => void;
  audience: Audience;
  expired: boolean;
  origin: HTMLElement | null;
  account?: string;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: user = null, isPending } = useSession();
  const { mutate: logout } = useLogout();
  const client = useQueryClient();
  const toast = useToast();
  const current = useRef<Pending | null>(null);
  const leaving = useRef(false);
  const [dialog, setDialog] = useState<Pending | null>(null);

  const ask = useCallback((audience: Audience = "seeker", previous?: Me) => {
    if (current.current) return current.current.promise;
    const { promise, resolve } = Promise.withResolvers<Me | null>();
    const prompt = {
      promise,
      resolve,
      audience,
      expired: !!previous,
      account: previous?.id,
      origin: document.activeElement instanceof HTMLElement ? document.activeElement : null,
    };
    current.current = prompt;
    setDialog(prompt);
    return promise;
  }, []);

  /** Session ирээгүй байхад дарсан бол эхлээд түүнийг хүлээнэ: нэвтэрсэн хүнээс дахин нэвтрэхийг асуухгүй. */
  const login = useCallback(
    async (audience?: Audience) => (await client.ensureQueryData(sessionQuery).catch(() => null)) ?? ask(audience),
    [client, ask],
  );

  useEffect(
    () =>
      onUnauthorized(async (probe) => {
        const previous = client.getQueryData<Me | null>(qk.me.session());
        if (probe && !previous) return false;
        const next = await ask(previous?.role === "employer" ? "employer" : "seeker", previous ?? undefined);
        return !!next && (!previous || previous.id === next.id);
      }),
    [ask, client],
  );

  function finish(next: Me | null) {
    if (!dialog) return;
    const switched = dialog.account && next && next.id !== dialog.account;
    dialog.resolve(switched ? null : next);
    current.current = null;
    setDialog(null);
    if (switched || (!next && dialog.expired)) {
      client.clear();
      window.location.replace("/");
    }
  }

  const signOut = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    logout(undefined, {
      onSuccess: () => window.location.replace("/"),
      onError: () => toast.show({ text: "Гарах боломжгүй байна. Дахин оролдоно уу.", tone: "error" }),
      onSettled: () => {
        leaving.current = false;
      },
    });
  }, [logout, toast]);

  const [session] = useState(createSessionStore);
  const auth = useMemo(() => ({ login, logout: signOut, session }), [login, signOut, session]);
  const active = !!dialog;
  useLayoutEffect(() => session.set({ user, ready: !isPending, active }), [session, user, isPending, active]);

  return (
    <AuthContext value={auth}>
      {children}
      {dialog && (
        <LoginDialog audience={dialog.audience} expired={dialog.expired} origin={dialog.origin} finish={finish} />
      )}
    </AuthContext>
  );
}
