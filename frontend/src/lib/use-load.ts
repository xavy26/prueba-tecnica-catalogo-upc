"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError } from "./api";
import { useToken } from "./session";

interface LoadState<T> {
  data: T | null;
  error: ApiError | null;
  loading: boolean;
}

/** Carga datos al montar. `load` debe estar memoizado (useCallback) para no repetir la petición. */
export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<LoadState<T>>({ data: null, error: null, loading: true });
  const [attempt, setAttempt] = useState(0);
  // Next 16 conserva (oculta) las pantallas ya visitadas: al cambiar de sesión hay que volver a pedir
  // los datos y no mostrar los del usuario anterior.
  const token = useToken();

  useEffect(() => {
    // Sin sesión no se pide nada: AppShell redirige al login.
    if (!token) return;
    let cancelled = false;
    load().then(
      (data) => !cancelled && setState({ data, error: null, loading: false }),
      (err: unknown) => {
        if (cancelled) return;
        const error = err instanceof ApiError ? err : new ApiError(0, ["Error inesperado"]);
        setState({ data: null, error, loading: false });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [load, attempt, token]);

  const reload = useCallback(() => {
    setState((s) => ({ ...s, loading: true }));
    setAttempt((n) => n + 1);
  }, []);

  /** Actualiza el dato en memoria (p. ej. tras eliminar) sin volver a pedirlo. */
  const setData = useCallback(
    (update: (current: T) => T) =>
      setState((s) => (s.data === null ? s : { ...s, data: update(s.data) })),
    [],
  );

  return token
    ? { ...state, reload, setData }
    : { data: null, error: null, loading: true, reload, setData };
}
