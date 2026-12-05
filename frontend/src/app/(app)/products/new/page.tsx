"use client";

import { AdminOnly } from "@/components/admin-only";
import { ProductForm } from "@/components/product-form";

export default function NewProductPage() {
  return (
    <AdminOnly>
      <ProductForm mode="create" />
    </AdminOnly>
  );
}
