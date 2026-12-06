import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

/** Vínculo de regreso al listado, común a detalle, creación y edición. */
export function BackLink() {
  return (
    <Link
      href="/products"
      className="-ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-sm px-1 text-sm font-medium text-primary underline-offset-4 hover:underline md:min-h-0"
    >
      <ArrowLeftIcon className="size-4" aria-hidden="true" />
      Volver al listado
    </Link>
  );
}

/** Título de pantalla (único h1) con un apoyo opcional y acciones a la derecha. */
export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
      <div className="min-w-0">
        <h1 className="condensed text-2xl font-semibold tracking-tight md:text-[1.75rem] md:leading-9">{title}</h1>
        {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions}
    </div>
  );
}
