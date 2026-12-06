"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/providers";
import { Alert, btn, Field, inputClass } from "@/components/ui";
import { ApiError } from "@/lib/api";

const TEST_USERS = [
  { username: "admin@prueba.local", password: "Admin123!", label: "admin (CRUD completo)" },
  { username: "manager@prueba.local", password: "Manager123!", label: "manager (solo consulta)" },
];

export default function LoginPage() {
  const router = useRouter();
  const { user, ready, login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (ready && user) router.replace("/products");
  }, [ready, user, router]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!username.trim() || !password) {
      setError("Ingresa el usuario y la contraseña.");
      return;
    }
    setBusy(true);
    try {
      await login(username.trim(), password);
      router.replace("/products");
    } catch (err) {
      // 401: la API indica si el usuario no existe o si la contraseña es incorrecta.
      setError(err instanceof ApiError ? err.messages.join(" ") : "No se pudo iniciar sesión.");
    } finally {
      // La pantalla puede quedar oculta pero viva (Next 16): no debe seguir en «Ingresando…».
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-5">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Catálogo de Productos UPC</h1>
          <p className="mt-1 text-sm text-stone-600">Inicia sesión para consultar el catálogo.</p>
        </div>

        <form onSubmit={onSubmit} noValidate className="space-y-4 rounded-lg border border-stone-200 bg-white p-5">
          {error && <Alert>{error}</Alert>}
          <Field label="Usuario" htmlFor="username">
            <input
              id="username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={inputClass()}
              placeholder="correo@prueba.local"
            />
          </Field>
          <Field label="Contraseña" htmlFor="password">
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass()}
            />
          </Field>
          <button type="submit" disabled={busy} className={`${btn("primary")} w-full`}>
            {busy ? "Ingresando…" : "Ingresar"}
          </button>
        </form>

        <div className="rounded-lg border border-dashed border-stone-300 p-4 text-xs text-stone-600">
          <p className="font-medium text-stone-700">Credenciales de prueba</p>
          <ul className="mt-2 space-y-1.5">
            {TEST_USERS.map((u) => (
              <li key={u.username} className="flex items-center justify-between gap-2">
                <span>
                  <span className="font-mono">{u.username}</span> · {u.label}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setUsername(u.username);
                    setPassword(u.password);
                    setError(null);
                  }}
                  className="shrink-0 font-medium text-accent underline-offset-2 hover:underline"
                >
                  Usar
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
