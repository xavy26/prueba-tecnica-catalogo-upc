"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { useAuth, useFlash } from "@/components/providers";
import { Alert, btn } from "@/components/ui";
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

  if (loading) return <p className="text-sm text-stone-500">Cargando producto…</p>;

  if (error || !product) {
    return (
      <div className="space-y-4">
        {/* 404: la API informa con un mensaje claro que el producto no existe */}
        <Alert>{error?.messages.join(" ") ?? "No se pudo cargar el producto."}</Alert>
        <Link href="/products" className={btn("secondary")}>
          Volver al listado
        </Link>
      </div>
    );
  }

  const rows: [string, string][] = [
    ["Id", String(product.id)],
    ["UpcDescription", product.upcDescription || "(sin descripción)"],
    ["UpcCode", product.upcCode],
    ["Categoría", product.categoryCode],
    ["SubCategoría", product.subCategoryCode],
    ["Fecha de alta (DateAdded)", `${formatDate(product.dateAdded)} · ${product.dateAdded}`],
    ["Fecha de modificación (UpdatedDate)", `${formatDate(product.updatedDate)} · ${product.updatedDate}`],
    ["Agregado por (AddedBy)", product.addedBy ?? "—"],
    ["Modificado por (ModifiedBy)", product.modifiedBy ?? "—"],
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-lg font-semibold tracking-tight">Detalle del producto</h1>
        <Link href="/products" className="text-sm font-medium text-accent hover:underline">
          ← Volver al listado
        </Link>
      </div>

      <dl className="divide-y divide-stone-100 rounded-lg border border-stone-200 bg-white">
        {rows.map(([label, value]) => (
          <div key={label} className="grid grid-cols-3 gap-3 px-4 py-3 text-sm">
            <dt className="text-stone-600">{label}</dt>
            <dd className="col-span-2 break-words font-medium">{value}</dd>
          </div>
        ))}
      </dl>

      {isAdmin && (
        <div className="flex gap-2">
          <Link href={`/products/${product.id}/edit`} className={btn("primary")}>
            Editar
          </Link>
          <button type="button" onClick={() => setConfirming(true)} className={btn("danger")}>
            Eliminar
          </button>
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
            ¿Seguro que quieres eliminar <strong>{product.upcDescription || product.upcCode}</strong>? Esta acción no
            se puede deshacer.
          </p>
          {deleteError && (
            <div className="mt-3">
              <Alert>{deleteError}</Alert>
            </div>
          )}
        </ConfirmDialog>
      )}
    </div>
  );
}
