"use client";
import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { ButtonLink, type ButtonLinkProps } from "@/components/ui/Button";
import type { Me, OtpRequest } from "@/lib/api/schema";
import { changeDialog, selectedDialog } from "@/components/dialogs/navigation";
import { loginHref } from "@/config/nav";

export type Audience = OtpRequest["audience"];

interface AuthState {
  user: Me | null;
  /** Session тодорсон (зочин бол `user: null`). */
  ready: boolean;
  /** Нэвтрэх цонх нээлттэй. */
  active: boolean;
}
interface AuthActions {
  login: (audience?: Audience) => Promise<Me | null>;
  logout: () => void;
}
interface SessionStore {
  get: () => AuthState;
  set: (next: AuthState) => void;
  subscribe: (listener: () => void) => () => void;
}

const PENDING: AuthState = { user: null, ready: false, active: false };

/**
 * Session-ийг context-ийн утгаар биш store-оор түгээнэ. Context-ийн утга өөрчлөгдвөл React хараахан hydrate хийгээгүй
 * Suspense хэсэг бүрийн серверээс ирсэн HTML-ийг хаяж, browser дээр дахин зурдаг (D-018).
 */
export function createSessionStore(initial: AuthState = PENDING): SessionStore {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    set: (next) => {
      state = next;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** Утга нь тогтмол. Төлвийг `useAuth`-аар уншина. */
export const AuthContext = createContext<(AuthActions & { session: SessionStore }) | null>(null);
/** Серверийн мэдэх хэрэглэгч (самбар): browser-ийн session ирэх хүртэл хэрэглэнэ. */
export const ServerUserContext = createContext<Me | null>(null);

const idle = () => () => {};
const pending = () => PENDING;

export function useAuth(): (AuthState & AuthActions) | null {
  const auth = useContext(AuthContext);
  const known = useContext(ServerUserContext);
  // Hydrate хийх үед серверийн HTML-тэй ижил төлөв (`pending`), дараа нь бодит төлөв.
  const state = useSyncExternalStore(auth?.session.subscribe ?? idle, auth?.session.get ?? pending, pending);
  return useMemo(() => {
    if (!auth) return null;
    const { login, logout } = auth;
    return { login, logout, ...(state.ready || !known ? state : { ...state, user: known, ready: true }) };
  }, [auth, state, known]);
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
        const trigger = e.currentTarget;
        void auth.login(audience).then((me) => {
          if (me?.role === "seeker" && !me.profileKind && !selectedDialog(new URLSearchParams(location.search)))
            changeDialog("register", trigger);
        });
      }}
    >
      Нэвтрэх
    </ButtonLink>
  );
}
