"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback } from "react";
import { AdminOnly } from "@/components/admin-only";
import { ProductForm } from "@/components/product-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { useLoad } from "@/lib/use-load";

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const load = useCallback(() => api.getProduct(id), [id]);
  const { data: product, error, loading } = useLoad(load);

  return (
    <AdminOnly>
      {loading && (
        <div className="mx-auto max-w-3xl space-y-5" role="status">
          <span className="sr-only">Cargando producto…</span>
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      )}
      {error && (
        <div className="mx-auto max-w-3xl space-y-4">
          <Alert>{error.messages.join(" ")}</Alert>
          <Button asChild variant="outline">
            <Link href="/products">Volver al listado</Link>
          </Button>
        </div>
      )}
      {product && <ProductForm mode="edit" product={product} />}
    </AdminOnly>
  );
}
