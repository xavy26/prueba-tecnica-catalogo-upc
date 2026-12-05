import { useSyncExternalStore } from 'react';
import type { Role, SessionUser } from './types';

const KEY = 'accessToken';
const EVENT = 'session-changed';

export function getToken(): string | null {
  return typeof window === 'undefined' ? null : window.localStorage.getItem(KEY);
}

export function saveToken(token: string): void {
  window.localStorage.setItem(KEY, token);
  window.dispatchEvent(new Event(EVENT));
}

/** Cierra la sesión: el token se descarta del localStorage. */
export function clearToken(): void {
  window.localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('storage', onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

/** Token actual; null en el servidor y mientras no hay sesión. */
export function useToken(): string | null {
  return useSyncExternalStore(subscribe, getToken, () => null);
}

const noopSubscribe = () => () => undefined;

/** false en el render del servidor y en la hidratación; true ya en el navegador. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

/** Lee los claims (sub, username, role) del payload. La firma la valida la API, no el Front. */
export function decodeToken(token: string): SessionUser | null {
  try {
    const payload = token.split('.')[1];
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const claims = JSON.parse(new TextDecoder().decode(bytes)) as {
      sub?: number;
      username?: string;
      role?: Role;
    };
    if (!claims.username || (claims.role !== 'admin' && claims.role !== 'manager')) return null;
    return { id: Number(claims.sub), username: claims.username, role: claims.role };
  } catch {
    return null;
  }
}
