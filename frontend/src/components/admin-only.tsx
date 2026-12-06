"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth, useFlash } from "./providers";

/** El manager no ve crear/editar: si llega por URL se le devuelve al listado. La API igual responde 403. */
export function AdminOnly({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user } = useAuth();
  const flash = useFlash();
  const allowed = user?.role === "admin";

  useEffect(() => {
    if (user && !allowed) {
      flash.show("Tu rol (manager) solo permite consultar productos.", "info");
      router.replace("/products");
    }
  }, [user, allowed, flash, router]);

  return allowed ? <>{children}</> : null;
}
