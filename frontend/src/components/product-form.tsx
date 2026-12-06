"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { api, ApiError } from "@/lib/api";
import { nowIsoUtc } from "@/lib/format";
import type { Product, ProductInput, SubCategory } from "@/lib/types";
import { useLoad } from "@/lib/use-load";
import { CategoryTag } from "./category-tag";
import { Field } from "./field";
import { BackLink } from "./page-header";
import { useAuth, useFlash } from "./providers";

type Props = { mode: "create" } | { mode: "edit"; product: Product };

type FieldName = keyof ProductInput;
type Errors = Partial<Record<FieldName, string>>;

const FIELD_NAMES: FieldName[] = [
  "upcCode",
  "upcDescription",
  "categoryCode",
  "subCategoryCode",
  "dateAdded",
  "addedBy",
  "updatedDate",
  "modifiedBy",
];

/** Los mensajes 400 de la API empiezan por el nombre del campo ("upcCode es obligatorio"). */
function fieldOf(message: string): FieldName | null {
  return FIELD_NAMES.find((f) => message.startsWith(`${f} `)) ?? null;
}

function validate(values: ProductInput): Errors {
  const errors: Errors = {};
  if (!values.upcCode.trim()) errors.upcCode = "El UpcCode es obligatorio.";
  else if (!/^\d{12}$/.test(values.upcCode.trim())) errors.upcCode = "El UpcCode debe tener exactamente 12 dígitos.";
  if (!values.categoryCode) errors.categoryCode = "La Categoría es obligatoria (categoryCode).";
  if (!values.subCategoryCode) errors.subCategoryCode = "La SubCategoría es obligatoria (subCategoryCode).";
  return errors;
}

/** Lleva el foco al primer campo con error para que teclado y lectores de pantalla lo encuentren. */
function focusFirstInvalid(errors: Errors) {
  const first = FIELD_NAMES.find((f) => errors[f]);
  if (first) requestAnimationFrame(() => document.getElementById(first)?.focus());
}

export function ProductForm(props: Props) {
  const router = useRouter();
  const { user } = useAuth();
  const flash = useFlash();
  const editing = props.mode === "edit" ? props.product : null;

  const [upcCode, setUpcCode] = useState(editing?.upcCode ?? "");
  const [upcDescription, setUpcDescription] = useState(editing?.upcDescription ?? "");
  const [categoryCode, setCategoryCode] = useState(editing?.categoryCode ?? "");
  const [subCategoryCode, setSubCategoryCode] = useState(editing?.subCategoryCode ?? "");

  // Auditoría: se muestra y se envía tal como el usuario la ve (HU-02 CA7).
  const [audit] = useState(() => {
    const now = nowIsoUtc();
    const username = user?.username ?? "";
    return {
      dateAdded: editing?.dateAdded ?? now,
      addedBy: editing?.addedBy ?? username,
      updatedDate: now,
      modifiedBy: username,
    };
  });

  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadCategories = useCallback(() => api.listCategories(), []);
  const { data: categories, error: categoriesError } = useLoad(loadCategories);

  // HU-E3: las SubCategorías dependen de la Categoría elegida.
  const [subs, setSubs] = useState<{ forCategory: string; items: SubCategory[] } | null>(null);
  const [subsError, setSubsError] = useState<string | null>(null);
  useEffect(() => {
    if (!categoryCode) return;
    let cancelled = false;
    api.listSubCategories(categoryCode).then(
      (items) => {
        if (cancelled) return;
        setSubs({ forCategory: categoryCode, items });
        setSubsError(null);
      },
      (err: unknown) => {
        if (!cancelled) setSubsError(err instanceof ApiError ? err.messages.join(" ") : "Error al cargar subcategorías");
      },
    );
    return () => {
      cancelled = true;
    };
  }, [categoryCode]);

  const subOptions = categoryCode && subs?.forCategory === categoryCode ? subs.items : [];
  const loadingSubs = !!categoryCode && subs?.forCategory !== categoryCode && !subsError;

  function onCategoryChange(code: string) {
    setCategoryCode(code);
    setSubCategoryCode(""); // al cambiar la Categoría se limpia la selección anterior
    setSubs(null);
    setErrors((e) => ({ ...e, categoryCode: undefined, subCategoryCode: undefined }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    const values: ProductInput = {
      upcCode: upcCode.trim(),
      upcDescription: upcDescription.trim(),
      categoryCode,
      subCategoryCode,
      ...audit,
    };

    const localErrors = validate(values);
    if (Object.keys(localErrors).length) {
      setErrors(localErrors);
      focusFirstInvalid(localErrors);
      return;
    }

    setBusy(true);
    try {
      // HU-02 CA5: se pide el listado completo y se revisa si el código ya existe antes de enviar.
      const all = await api.listProducts();
      const duplicate = all.find((p) => p.upcCode === values.upcCode && p.id !== editing?.id);
      if (duplicate) {
        setErrors({
          upcCode: `El código ${values.upcCode} ya existe en el catálogo (${duplicate.upcDescription || `producto #${duplicate.id}`}).`,
        });
        focusFirstInvalid({ upcCode: "x" });
        setBusy(false);
        return;
      }

      if (editing) await api.updateProduct(editing.id, values);
      else await api.createProduct(values);

      flash.show(editing ? "Producto actualizado correctamente." : "Producto creado correctamente.");
      router.push("/products");
    } catch (err) {
      setBusy(false);
      if (!(err instanceof ApiError)) {
        setFormError("Ocurrió un error inesperado.");
        return;
      }
      if (err.status === 409) {
        setErrors({ upcCode: err.messages.join(" ") });
        focusFirstInvalid({ upcCode: "x" });
        return;
      }
      if (err.status === 400) {
        const mapped: Errors = {};
        const rest: string[] = [];
        for (const m of err.messages) {
          const field = fieldOf(m);
          if (field && !mapped[field]) mapped[field] = m;
          else rest.push(m);
        }
        setErrors(mapped);
        focusFirstInvalid(mapped);
        if (rest.length) setFormError(rest.join(" "));
        return;
      }
      // 500 u otros: soporte necesita el mensaje técnico completo, incluido el detalle.
      setFormError([...err.messages, err.detail].filter(Boolean).join(" — "));
    }
  }

  const aria = (field: FieldName) => ({
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `${field}-error` : undefined,
  });

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <BackLink />
      <div>
        <h1 className="condensed text-2xl font-semibold tracking-tight md:text-[1.75rem] md:leading-9">
          {editing ? "Editar producto" : "Nuevo producto"}
        </h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Los campos con <span className="text-destructive" aria-hidden="true">*</span>
          <span className="sr-only">asterisco</span> son obligatorios.
        </p>
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-6">
        {formError && <Alert>{formError}</Alert>}
        {categoriesError && <Alert>{categoriesError.messages.join(" ")}</Alert>}

        <section className="space-y-5 rounded-lg border border-border bg-card p-4 sm:p-5">
          <h2 className="text-base font-semibold tracking-tight">Producto</h2>

          <Field label="UpcDescription" htmlFor="upcDescription" error={errors.upcDescription}>
            <Input
              id="upcDescription"
              value={upcDescription}
              onChange={(e) => setUpcDescription(e.target.value)}
              maxLength={255}
              {...aria("upcDescription")}
            />
          </Field>

          <Field label="UpcCode" htmlFor="upcCode" required error={errors.upcCode} hint="12 dígitos. Debe ser único en el catálogo.">
            <Input
              id="upcCode"
              inputMode="numeric"
              autoComplete="off"
              value={upcCode}
              onChange={(e) => {
                setUpcCode(e.target.value);
                setErrors((x) => ({ ...x, upcCode: undefined }));
              }}
              maxLength={12}
              className="tnum tracking-wide sm:max-w-xs"
              {...aria("upcCode")}
            />
          </Field>
        </section>

        <section className="space-y-5 rounded-lg border border-border bg-card p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold tracking-tight">Clasificación</h2>
            {categoryCode && <CategoryTag code={categoryCode} tone="solid" />}
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Categoría" htmlFor="categoryCode" required error={errors.categoryCode}>
              <NativeSelect
                id="categoryCode"
                value={categoryCode}
                onChange={(e) => onCategoryChange(e.target.value)}
                {...aria("categoryCode")}
              >
                <option value="">Selecciona una categoría</option>
                {categories?.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </NativeSelect>
            </Field>

            <Field
              label="SubCategoría"
              htmlFor="subCategoryCode"
              required
              error={errors.subCategoryCode ?? subsError ?? undefined}
            >
              <NativeSelect
                id="subCategoryCode"
                value={subCategoryCode}
                disabled={!categoryCode || loadingSubs}
                onChange={(e) => {
                  setSubCategoryCode(e.target.value);
                  setErrors((x) => ({ ...x, subCategoryCode: undefined }));
                }}
                {...aria("subCategoryCode")}
              >
                <option value="">
                  {!categoryCode ? "Elige primero una categoría" : loadingSubs ? "Cargando…" : "Selecciona una subcategoría"}
                </option>
                {subOptions.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.name}
                  </option>
                ))}
              </NativeSelect>
            </Field>
          </div>
        </section>

        <fieldset className="space-y-4 rounded-lg border border-border bg-muted/60 p-4 sm:p-5">
          <legend className="float-left w-full text-base font-semibold tracking-tight">Auditoría</legend>
          <p className="clear-both text-sm text-muted-foreground">
            Solo lectura: se registra tal como la ves al guardar.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="DateAdded" htmlFor="dateAdded" error={errors.dateAdded}>
              <Input id="dateAdded" readOnly value={audit.dateAdded} className="tnum" {...aria("dateAdded")} />
            </Field>
            <Field label="AddedBy" htmlFor="addedBy" error={errors.addedBy}>
              <Input id="addedBy" readOnly value={audit.addedBy} {...aria("addedBy")} />
            </Field>
            <Field label="UpdatedDate" htmlFor="updatedDate" error={errors.updatedDate}>
              <Input id="updatedDate" readOnly value={audit.updatedDate} className="tnum" {...aria("updatedDate")} />
            </Field>
            <Field label="ModifiedBy" htmlFor="modifiedBy" error={errors.modifiedBy}>
              <Input id="modifiedBy" readOnly value={audit.modifiedBy} {...aria("modifiedBy")} />
            </Field>
          </div>
        </fieldset>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button asChild variant="outline">
            <Link href="/products">Cancelar</Link>
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? "Guardando…" : editing ? "Guardar cambios" : "Crear producto"}
          </Button>
        </div>
      </form>
    </div>
  );
}
