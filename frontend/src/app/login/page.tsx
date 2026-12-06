"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ScanBarcodeIcon } from "lucide-react";
import { Field } from "@/components/field";
import { useAuth } from "@/components/providers";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api";

const DEPARTMENTS = ["BEB", "LAC", "LIM", "PAN", "SNK"];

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
    <main className="flex flex-1 items-center justify-center px-4 py-10 sm:py-16">
      <div className="w-full max-w-md space-y-6">
        <div className="space-y-3">
          <span className="flex size-10 items-center justify-center rounded-lg bg-foreground text-background">
            <ScanBarcodeIcon className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="condensed text-2xl font-semibold tracking-tight">Catálogo de Productos UPC</h1>
            <p className="mt-1 text-sm text-muted-foreground">Inicia sesión para consultar el catálogo.</p>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-border bg-card">
        {/* Los cinco departamentos reales del catálogo, como la franja de una etiqueta de góndola. */}
        <ul aria-label="Departamentos del catálogo" className="grid grid-cols-5 text-center text-xs font-semibold tracking-wide text-white">
          {DEPARTMENTS.map((d) => (
            <li key={d} data-dept={d} className="bg-dept py-1.5">
              {d}
            </li>
          ))}
        </ul>
        <form onSubmit={onSubmit} noValidate className="space-y-5 p-5 sm:p-6">
          {error && <Alert>{error}</Alert>}
          <Field label="Usuario" htmlFor="username">
            <Input
              id="username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="correo@prueba.local"
            />
          </Field>
          <Field label="Contraseña" htmlFor="password">
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
          <Button type="submit" size="lg" disabled={busy} className="w-full">
            {busy ? "Ingresando…" : "Ingresar"}
          </Button>
        </form>
        </div>

        <section
          aria-labelledby="test-users"
          className="rounded-lg border border-dashed border-border-strong p-4 text-sm"
        >
          <h2 id="test-users" className="font-medium">
            Credenciales de prueba
          </h2>
          <ul className="mt-2 divide-y divide-border">
            {TEST_USERS.map((u) => (
              <li key={u.username} className="flex items-center justify-between gap-3 py-1.5">
                <span className="min-w-0 text-muted-foreground">
                  <span className="block truncate font-medium text-foreground">{u.username}</span>
                  {u.label}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setUsername(u.username);
                    setPassword(u.password);
                    setError(null);
                  }}
                >
                  Usar
                  <span className="sr-only"> {u.username}</span>
                </Button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
