"use client";

import { PencilIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { deptOf } from "@/components/category-tag";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { BackLink } from "@/components/page-header";
import { useAuth, useFlash } from "@/components/providers";
import { UpcBarcode } from "@/components/upc-barcode";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useLoad } from "@/lib/use-load";

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const flash = useFlash();
  const isAdmin = user?.role === "admin";

  const load = useCallback(() => api.getProduct(id), [id]);
  const { data: product, error, loading } = useLoad(load);

  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function confirmDelete() {
    if (!product) return;
    setDeleting(true);
    try {
      await api.deleteProduct(product.id);
      flash.show(`Producto «${product.upcDescription || product.upcCode}» eliminado.`);
      router.replace("/products");
    } catch (err) {
      setDeleteError(err instanceof ApiError ? err.messages.join(" ") : "No se pudo eliminar.");
      setDeleting(false);
    }
  }

  if (loading)
    return (
      <div className="mx-auto max-w-3xl space-y-5" role="status">
        <span className="sr-only">Cargando producto…</span>
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-9 w-72" />
        <Skeleton className="h-56 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        {/* 404: la API informa con un mensaje claro que el producto no existe */}
        <Alert>{error?.messages.join(" ") ?? "No se pudo cargar el producto."}</Alert>
        <Button asChild variant="outline">
          <Link href="/products">Volver al listado</Link>
        </Button>
      </div>
    );
  }

  // Descripción, UPC, categoría y subcategoría ya están en la etiqueta: aquí solo el resto de campos.
  const rows: [string, string][] = [
    ["Id", String(product.id)],
    ["Fecha de alta (DateAdded)", formatDate(product.dateAdded)],
    ["Fecha de modificación (UpdatedDate)", formatDate(product.updatedDate)],
    ["Agregado por (AddedBy)", product.addedBy ?? "—"],
    ["Modificado por (ModifiedBy)", product.modifiedBy ?? "—"],
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <BackLink />

      <h1 className="condensed text-2xl font-semibold tracking-tight md:text-[1.75rem] md:leading-9">Detalle del producto</h1>

      {/* La etiqueta de góndola: departamento, descripción y el UPC como código de barras. */}
      <section
        aria-label="Etiqueta del producto"
        className="overflow-hidden rounded-lg border border-border bg-card"
        data-dept={deptOf(product.categoryCode)}
      >
        <div className="flex items-center justify-between gap-3 bg-dept px-4 py-2.5 text-white sm:px-5">
          <span className="text-sm font-semibold tracking-wide">{product.categoryCode}</span>
          <span className="text-sm font-medium">{product.subCategoryCode}</span>
        </div>
        <div className="grid gap-5 p-4 sm:p-5 md:grid-cols-[1fr_auto] md:items-center md:gap-8">
          <div className="min-w-0 space-y-2">
            <p className="text-xl leading-snug font-semibold tracking-tight text-pretty md:text-2xl">
              {product.upcDescription || <span className="font-normal text-muted-foreground">(sin descripción)</span>}
            </p>
            <p className="text-sm text-muted-foreground">UpcCode</p>
            <p className="tnum condensed text-4xl leading-none font-semibold tracking-wide sm:text-5xl">{product.upcCode}</p>
          </div>
          <UpcBarcode code={product.upcCode} className="h-auto w-full max-w-[17rem] text-foreground md:w-64" />
        </div>
      </section>

      <dl className="divide-y divide-border rounded-lg border border-border bg-card">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-x-4 gap-y-0.5 px-4 py-3 text-sm sm:grid-cols-3 sm:px-5">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="tnum break-words font-medium sm:col-span-2">{value}</dd>
          </div>
        ))}
      </dl>

      {isAdmin && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button asChild>
            <Link href={`/products/${product.id}/edit`}>
              <PencilIcon aria-hidden="true" />
              Editar
            </Link>
          </Button>
          <Button type="button" variant="destructive-outline" onClick={() => setConfirming(true)}>
            <Trash2Icon aria-hidden="true" />
            Eliminar
          </Button>
        </div>
      )}

      {confirming && (
        <ConfirmDialog
          title="Eliminar producto"
          confirmLabel="Eliminar"
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setConfirming(false)}
        >
          <p>
            ¿Seguro que quieres eliminar <strong className="text-foreground">{product.upcDescription || product.upcCode}</strong>?
            Esta acción no se puede deshacer.
          </p>
          {deleteError && <Alert>{deleteError}</Alert>}
        </ConfirmDialog>
      )}
    </div>
  );
}
