"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { api } from "@/lib/api";
import { clearToken, decodeToken, saveToken, useHydrated, useToken } from "@/lib/session";
import type { SessionUser } from "@/lib/types";

interface AuthContextValue {
  /** null: sin sesión. */
  user: SessionUser | null;
  /** false hasta que se pudo leer el localStorage en el navegador. */
  ready: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

export type FlashKind = "success" | "info";

interface FlashContextValue {
  message: string | null;
  /** Solo presentación: `success` (por defecto) o `info` (p. ej. un aviso de permisos). */
  kind: FlashKind;
  show: (message: string, kind?: FlashKind) => void;
  dismiss: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const FlashContext = createContext<FlashContextValue | null>(null);

function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const flash = useFlash();
  const token = useToken();
  const ready = useHydrated();
  const user = useMemo(() => (token ? decodeToken(token) : null), [token]);

  const login = useCallback(async (username: string, password: string) => {
    const { accessToken } = await api.login(username, password);
    saveToken(accessToken);
  }, []);

  const logout = useCallback(() => {
    clearToken();
    flash.dismiss(); // un aviso de la sesión anterior no debe verlo el siguiente usuario
    router.replace("/login");
  }, [router, flash]);

  const value = useMemo(() => ({ user, ready, login, logout }), [user, ready, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function FlashProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const [kind, setKind] = useState<FlashKind>("success");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const dismiss = useCallback(() => setMessage(null), []);
  const show = useCallback((text: string, nextKind: FlashKind = "success") => {
    setMessage(text);
    setKind(nextKind);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(null), 6000);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  const value = useMemo(() => ({ message, kind, show, dismiss }), [message, kind, show, dismiss]);
  return <FlashContext.Provider value={value}>{children}</FlashContext.Provider>;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <FlashProvider>
      <AuthProvider>{children}</AuthProvider>
    </FlashProvider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <Providers>");
  return ctx;
}

export function useFlash(): FlashContextValue {
  const ctx = useContext(FlashContext);
  if (!ctx) throw new Error("useFlash debe usarse dentro de <Providers>");
  return ctx;
}
