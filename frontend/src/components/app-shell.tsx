"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useEffect, type ReactNode } from "react";
import { useAuth, useFlash } from "./providers";
import { Alert, btn, RoleBadge } from "./ui";

/** Protege las pantallas: sin sesión redirige al login. Incluye cabecera y mensajes de confirmación. */
export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user, ready, logout } = useAuth();
  const flash = useFlash();

  useEffect(() => {
    if (ready && !user) router.replace("/login");
  }, [ready, user, router]);

  // `key`: Next 16 conserva (oculta) las pantallas ya visitadas; al cambiar de usuario se vuelven a montar
  // para no arrastrar búsquedas ni datos de la sesión anterior.
  // `children` se renderiza siempre (oculto sin sesión): si el layout lo omitiera, Next 16 no podría
  // validar la navegación de las páginas. Las pantallas no piden datos mientras no haya token.
  return (
    <>
      {user ? (
        <header className="border-b border-stone-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
            <Link href="/products" className="text-base font-semibold tracking-tight">
              Catálogo UPC
            </Link>
            <div className="flex items-center gap-3 text-sm">
              <span className="hidden text-stone-600 sm:inline">{user.username}</span>
              <RoleBadge role={user.role} />
              <button type="button" onClick={logout} className={btn("secondary")}>
                Cerrar sesión
              </button>
            </div>
          </div>
        </header>
      ) : (
        <p className="p-8 text-sm text-stone-500">Verificando sesión…</p>
      )}
      <main key={user?.username ?? "anon"} hidden={!user} className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {flash.message && (
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="flex-1">
              <Alert kind="success">{flash.message}</Alert>
            </div>
            <button
              type="button"
              onClick={flash.dismiss}
              className="text-sm text-stone-500 hover:text-stone-800"
              aria-label="Cerrar aviso"
            >
              ✕
            </button>
          </div>
        )}
        {/* useParams() exige un límite Suspense al prerenderizar rutas dinámicas */}
        <Suspense fallback={<p className="text-sm text-stone-500">Cargando…</p>}>{children}</Suspense>
      </main>
    </>
  );
}
