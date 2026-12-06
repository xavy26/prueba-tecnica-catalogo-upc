"use client";

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  EyeIcon,
  PackageOpenIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  SearchXIcon,
  Trash2Icon,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { deptOf } from "@/components/category-tag";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { PageHeader } from "@/components/page-header";
import { useAuth, useFlash } from "@/components/providers";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Product } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

const PAGE_SIZE = 15;

/** Texto accesible de un vínculo de fila: «Ver» + el producto, sin cambiar el texto visible. */
function RowTarget({ product }: { product: Product }) {
  return <span className="sr-only"> {product.upcDescription || product.upcCode}</span>;
}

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

  const showSkeleton = loading && !products;
  const showEmpty = !loading && rows.length === 0 && !error;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Productos"
        description={products ? `${filtered.length} de ${products.length} productos` : "Cargando catálogo…"}
        actions={
          isAdmin && (
            <Button asChild>
              <Link href="/products/new">
                <PlusIcon aria-hidden="true" />
                Nuevo producto
              </Link>
            </Button>
          )
        }
      />

      <div className="relative max-w-xl">
        <SearchIcon
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Descripción, UPC o categoría"
          aria-label="Buscar productos"
          enterKeyHint="search"
          className="pl-9"
        />
      </div>

      {error && (
        <Alert>
          {error.messages.join(" ")}{" "}
          <button type="button" onClick={reload}>
            Reintentar
          </button>
        </Alert>
      )}

      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <Table>
          <TableHeader className="hidden border-b border-border bg-muted/60 md:table-header-group">
            <TableRow className="md:table-row">
              <TableHead className="w-24">Categoría</TableHead>
              <TableHead>UpcCode</TableHead>
              <TableHead>UpcDescription</TableHead>
              <TableHead>SubCategoría</TableHead>
              <TableHead className="hidden lg:table-cell">Fecha de alta</TableHead>
              <TableHead className="hidden lg:table-cell">Fecha de modificación</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="block md:table-row-group" aria-busy={showSkeleton}>
            {showSkeleton &&
              Array.from({ length: 8 }, (_, i) => (
                <TableRow key={i} className="block border-b border-border last:border-0 md:table-row">
                  <TableCell colSpan={7} className="block px-4 py-3.5">
                    {i === 0 && <span className="sr-only">Cargando…</span>}
                    <Skeleton className="h-5 w-full max-w-lg" />
                  </TableCell>
                </TableRow>
              ))}

            {showEmpty && (
              <TableRow className="block md:table-row">
                <TableCell colSpan={7} className="block px-4 py-12 text-center md:table-cell">
                  {search ? (
                    <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                      <SearchXIcon className="size-6 text-muted-foreground" aria-hidden="true" />
                      <p className="font-medium">Ningún producto coincide con la búsqueda.</p>
                      <p className="text-sm text-muted-foreground">
                        Prueba con otra palabra, un fragmento del UPC o el código de la categoría (BEB, LAC, LIM, PAN, SNK).
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        className="mt-1"
                        onClick={() => {
                          setSearch("");
                          setPage(1);
                        }}
                      >
                        Limpiar búsqueda
                      </Button>
                    </div>
                  ) : (
                    <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                      <PackageOpenIcon className="size-6 text-muted-foreground" aria-hidden="true" />
                      <p className="font-medium">No hay productos.</p>
                      {isAdmin && (
                        <p className="text-sm text-muted-foreground">Crea el primero con «Nuevo producto».</p>
                      )}
                    </div>
                  )}
                </TableCell>
              </TableRow>
            )}

            {rows.map((p) => (
              <TableRow
                key={p.id}
                data-dept={deptOf(p.categoryCode)}
                className="group/row grid grid-cols-[1fr_auto] items-center gap-x-3 border-b border-border pb-3 transition-colors duration-150 ease-out last:border-0 hover:bg-muted/60 focus-within:bg-muted/60 md:table-row md:pb-0"
              >
                {/* Banda del departamento: franja en móvil, primera columna en escritorio. */}
                <TableCell className="col-span-2 mb-2 flex items-center justify-between bg-dept px-4 py-1 text-xs font-semibold tracking-wide text-white md:mb-0 md:table-cell md:w-24 md:px-3 md:py-2.5 md:text-center">
                  <span>{p.categoryCode}</span>
                  <span className="font-medium md:hidden">{p.subCategoryCode}</span>
                </TableCell>
                <TableCell className="tnum condensed col-start-1 px-4 py-0 text-[1.0625rem] leading-6 font-semibold tracking-wide md:table-cell md:px-3 md:py-2.5">
                  {p.upcCode}
                </TableCell>
                <TableCell className="col-start-1 row-start-3 px-4 py-0 leading-snug md:table-cell md:px-3 md:py-2.5">
                  {p.upcDescription || <span className="text-muted-foreground">(sin descripción)</span>}
                </TableCell>
                <TableCell className="hidden text-muted-foreground md:table-cell">{p.subCategoryCode}</TableCell>
                <TableCell className="tnum hidden whitespace-nowrap text-xs text-muted-foreground lg:table-cell">
                  {formatDate(p.dateAdded)}
                </TableCell>
                <TableCell className="tnum hidden whitespace-nowrap text-xs text-muted-foreground lg:table-cell">
                  {formatDate(p.updatedDate)}
                </TableCell>
                <TableCell className="col-start-2 row-span-2 row-start-2 px-0 py-0 pr-3 md:table-cell md:px-3 md:py-2 md:whitespace-nowrap md:text-right">
                  <div className="flex items-center gap-1 md:justify-end">
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="text-primary max-md:size-11 max-md:px-0 md:border-transparent md:bg-transparent md:hover:bg-accent"
                    >
                      <Link href={`/products/${p.id}`} title="Ver">
                        <EyeIcon className="md:hidden" aria-hidden="true" />
                        <span className="max-md:sr-only">Ver</span>
                        <RowTarget product={p} />
                      </Link>
                    </Button>
                    {isAdmin && (
                      <>
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="text-primary max-md:size-11 max-md:px-0 md:border-transparent md:bg-transparent md:hover:bg-accent"
                        >
                          <Link href={`/products/${p.id}/edit`} title="Editar">
                            <PencilIcon className="md:hidden" aria-hidden="true" />
                            <span className="max-md:sr-only">Editar</span>
                            <RowTarget product={p} />
                          </Link>
                        </Button>
                        <Button
                          type="button"
                          variant="destructive-outline"
                          size="sm"
                          title="Eliminar"
                          className="ml-2 max-md:size-11 max-md:px-0 md:ml-5"
                          onClick={() => {
                            setDeleteError(null);
                            setToDelete(p);
                          }}
                        >
                          <Trash2Icon className="md:hidden" aria-hidden="true" />
                          <span className="max-md:sr-only">Eliminar</span>
                          <RowTarget product={p} />
                        </Button>
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {pages > 1 && (
          <nav
            className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-4 py-3 text-sm"
            aria-label="Paginación"
          >
            <span className="tnum text-muted-foreground">
              Página {current} de {pages}
            </span>
            <div className="flex gap-2">
              <Button type="button" variant="outline" disabled={current === 1} onClick={() => setPage(current - 1)}>
                <ChevronLeftIcon aria-hidden="true" />
                Anterior
              </Button>
              <Button type="button" variant="outline" disabled={current === pages} onClick={() => setPage(current + 1)}>
                Siguiente
                <ChevronRightIcon aria-hidden="true" />
              </Button>
            </div>
          </nav>
        )}
      </div>

      {toDelete && (
        <ConfirmDialog
          title="Eliminar producto"
          confirmLabel="Eliminar"
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        >
          <p>
            ¿Seguro que quieres eliminar <strong className="text-foreground">{toDelete.upcDescription || toDelete.upcCode}</strong>{" "}
            (UPC <span className="tnum text-foreground">{toDelete.upcCode}</span>)? Esta acción no se puede deshacer.
          </p>
          {deleteError && <Alert>{deleteError}</Alert>}
        </ConfirmDialog>
      )}
    </div>
  );
}
