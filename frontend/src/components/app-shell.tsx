"use client";

import { CircleCheckIcon, InfoIcon, LogOutIcon, ScanBarcodeIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth, useFlash } from "./providers";
import { RoleBadge } from "./role-badge";

/** Aviso temporal (6 s) tras crear, editar o eliminar. La región existe siempre para que se anuncie. */
function FlashToast() {
  const flash = useFlash();
  const Icon = flash.kind === "info" ? InfoIcon : CircleCheckIcon;
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-4 sm:justify-end sm:px-6 sm:pb-6"
    >
      {flash.message && (
        <div
          key={flash.message}
          className="toast-in pointer-events-auto flex w-full max-w-md items-start gap-2.5 rounded-lg border border-border-strong bg-card py-3 pr-2 pl-3.5 text-sm shadow-[0_12px_32px_-12px_rgb(16_20_26/0.3)]"
        >
          <Icon
            className={flash.kind === "info" ? "mt-0.5 size-4 shrink-0 text-primary" : "mt-0.5 size-4 shrink-0 text-success"}
            aria-hidden="true"
          />
          <p className="min-w-0 flex-1 leading-snug break-words">{flash.message}</p>
          <button
            type="button"
            onClick={flash.dismiss}
            aria-label="Cerrar aviso"
            className="-my-1 inline-flex size-11 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground md:size-8"
          >
            <XIcon className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

function ContentFallback() {
  return (
    <div className="space-y-4" role="status" aria-label="Cargando">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

/** Protege las pantallas: sin sesión redirige al login. Incluye cabecera y mensajes de confirmación. */
export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user, ready, logout } = useAuth();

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
        <>
          <a
            href="#contenido"
            className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-2 focus-visible:left-2 focus-visible:z-50 focus-visible:rounded-md focus-visible:bg-card focus-visible:px-3 focus-visible:py-2 focus-visible:text-sm focus-visible:font-medium focus-visible:shadow-md"
          >
            Saltar al contenido
          </a>
          <header className="sticky top-0 z-30 border-b border-border bg-card">
            <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
              <Link
                href="/products"
                className="-ml-1 flex min-h-11 items-center gap-2.5 rounded-md px-1 text-[0.95rem] font-semibold tracking-tight"
              >
                <span className="flex size-7 items-center justify-center rounded-md bg-foreground text-background">
                  <ScanBarcodeIcon className="size-4" aria-hidden="true" />
                </span>
                Catálogo UPC
              </Link>
              <div className="flex items-center gap-2 sm:gap-3">
                <span className="hidden max-w-56 truncate text-sm text-muted-foreground sm:inline">{user.username}</span>
                <RoleBadge role={user.role} />
                <Button type="button" variant="outline" size="sm" onClick={logout} className="max-sm:size-11 max-sm:px-0">
                  <LogOutIcon aria-hidden="true" />
                  <span className="max-sm:sr-only">Cerrar sesión</span>
                </Button>
              </div>
            </div>
          </header>
        </>
      ) : (
        <p className="p-8 text-sm text-muted-foreground" role="status">
          Verificando sesión…
        </p>
      )}
      <main
        id="contenido"
        tabIndex={-1}
        key={user?.username ?? "anon"}
        hidden={!user}
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8"
      >
        {/* useParams() exige un límite Suspense al prerenderizar rutas dinámicas */}
        <Suspense fallback={<ContentFallback />}>{children}</Suspense>
      </main>
      {user && <FlashToast />}
    </>
  );
}
