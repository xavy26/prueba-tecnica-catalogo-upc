"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback } from "react";
import { AdminOnly } from "@/components/admin-only";
import { ProductForm } from "@/components/product-form";
import { Alert, btn } from "@/components/ui";
import { api } from "@/lib/api";
import { useLoad } from "@/lib/use-load";

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const load = useCallback(() => api.getProduct(id), [id]);
  const { data: product, error, loading } = useLoad(load);

  return (
    <AdminOnly>
      {loading && <p className="text-sm text-stone-500">Cargando producto…</p>}
      {error && (
        <div className="space-y-4">
          <Alert>{error.messages.join(" ")}</Alert>
          <Link href="/products" className={btn("secondary")}>
            Volver al listado
          </Link>
        </div>
      )}
      {product && <ProductForm mode="edit" product={product} />}
    </AdminOnly>
  );
}
