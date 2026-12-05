"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { useAuth, useFlash } from "@/components/providers";
import { Alert, btn, inputClass } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Product } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

const PAGE_SIZE = 15;

export default function ProductsPage() {
  const { user } = useAuth();
  const flash = useFlash();
  const isAdmin = user?.role === "admin";

  const load = useCallback(() => api.listProducts(), []);
  const { data: products, error, loading, reload, setData } = useLoad(load);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!products || !q) return products ?? [];
    return products.filter((p) =>
      [p.upcDescription, p.upcCode, p.categoryCode, p.subCategoryCode].some((v) =>
        v.toLowerCase().includes(q),
      ),
    );
  }, [products, search]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await api.deleteProduct(toDelete.id);
      const removed = toDelete;
      setData((list) => list.filter((p) => p.id !== removed.id));
      setToDelete(null);
      flash.show(`Producto «${removed.upcDescription || removed.upcCode}» eliminado.`);
    } catch (err) {
      setDeleteError(err instanceof ApiError ? err.messages.join(" ") : "No se pudo eliminar.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Productos</h1>
          <p className="text-sm text-stone-600">
            {products ? `${filtered.length} de ${products.length} productos` : "Cargando catálogo…"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Buscar por nombre, UPC…"
            aria-label="Buscar productos"
            className={`${inputClass()} w-64`}
          />
          {isAdmin && (
            <Link href="/products/new" className={btn("primary")}>
              Nuevo producto
            </Link>
          )}
        </div>
      </div>

      {error && (
        <Alert>
          {error.messages.join(" ")}{" "}
          <button type="button" onClick={reload} className="font-medium underline">
            Reintentar
          </button>
        </Alert>
      )}

      <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white">
        <table className="w-full min-w-[56rem] text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wide text-stone-600">
            <tr>
              <th className="px-3 py-2.5 font-medium">UpcDescription</th>
              <th className="px-3 py-2.5 font-medium">UpcCode</th>
              <th className="px-3 py-2.5 font-medium">Categoría</th>
              <th className="px-3 py-2.5 font-medium">SubCategoría</th>
              <th className="px-3 py-2.5 font-medium">Fecha de alta</th>
              <th className="px-3 py-2.5 font-medium">Fecha de modificación</th>
              <th className="px-3 py-2.5 text-right font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {loading && !products && (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-stone-500">
                  Cargando…
                </td>
              </tr>
            )}
            {!loading && rows.length === 0 && !error && (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-stone-500">
                  {search ? "Ningún producto coincide con la búsqueda." : "No hay productos."}
                </td>
              </tr>
            )}
            {rows.map((p) => (
              <tr key={p.id} className="hover:bg-stone-50">
                <td className="px-3 py-2.5 font-medium">
                  {p.upcDescription || <span className="text-stone-400">(sin descripción)</span>}
                </td>
                <td className="px-3 py-2.5 font-mono text-xs">{p.upcCode}</td>
                <td className="px-3 py-2.5">{p.categoryCode}</td>
                <td className="px-3 py-2.5">{p.subCategoryCode}</td>
                <td className="whitespace-nowrap px-3 py-2.5 text-stone-600">{formatDate(p.dateAdded)}</td>
                <td className="whitespace-nowrap px-3 py-2.5 text-stone-600">{formatDate(p.updatedDate)}</td>
                <td className="whitespace-nowrap px-3 py-2.5 text-right">
                  <Link href={`/products/${p.id}`} className="font-medium text-accent hover:underline">
                    Ver
                  </Link>
                  {isAdmin && (
                    <>
                      <Link href={`/products/${p.id}/edit`} className="ml-3 font-medium text-accent hover:underline">
                        Editar
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteError(null);
                          setToDelete(p);
                        }}
                        className="ml-3 font-medium text-red-700 hover:underline"
                      >
                        Eliminar
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <nav className="flex items-center justify-between text-sm" aria-label="Paginación">
          <span className="text-stone-600">
            Página {current} de {pages}
          </span>
          <div className="flex gap-2">
            <button type="button" disabled={current === 1} onClick={() => setPage(current - 1)} className={btn("secondary")}>
              Anterior
            </button>
            <button type="button" disabled={current === pages} onClick={() => setPage(current + 1)} className={btn("secondary")}>
              Siguiente
            </button>
          </div>
        </nav>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Eliminar producto"
          confirmLabel="Eliminar"
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        >
          <p>
            ¿Seguro que quieres eliminar <strong>{toDelete.upcDescription || toDelete.upcCode}</strong> (UPC{" "}
            <span className="font-mono">{toDelete.upcCode}</span>)? Esta acción no se puede deshacer.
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
