"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";
import { nowIsoUtc } from "@/lib/format";
import type { Product, ProductInput, SubCategory } from "@/lib/types";
import { useLoad } from "@/lib/use-load";
import { useAuth, useFlash } from "./providers";
import { Alert, btn, Field, inputClass } from "./ui";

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
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-lg font-semibold tracking-tight">{editing ? "Editar producto" : "Nuevo producto"}</h1>
        <Link href="/products" className="text-sm font-medium text-accent hover:underline">
          ← Volver al listado
        </Link>
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-lg border border-stone-200 bg-white p-5">
        {formError && <Alert>{formError}</Alert>}
        {categoriesError && <Alert>{categoriesError.messages.join(" ")}</Alert>}

        <Field label="UpcDescription" htmlFor="upcDescription" error={errors.upcDescription}>
          <input
            id="upcDescription"
            value={upcDescription}
            onChange={(e) => setUpcDescription(e.target.value)}
            maxLength={255}
            className={inputClass(!!errors.upcDescription)}
            {...aria("upcDescription")}
          />
        </Field>

        <Field label="UpcCode" htmlFor="upcCode" required error={errors.upcCode} hint="12 dígitos. Debe ser único en el catálogo.">
          <input
            id="upcCode"
            inputMode="numeric"
            value={upcCode}
            onChange={(e) => {
              setUpcCode(e.target.value);
              setErrors((x) => ({ ...x, upcCode: undefined }));
            }}
            maxLength={12}
            className={`${inputClass(!!errors.upcCode)} font-mono`}
            {...aria("upcCode")}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Categoría" htmlFor="categoryCode" required error={errors.categoryCode}>
            <select
              id="categoryCode"
              value={categoryCode}
              onChange={(e) => onCategoryChange(e.target.value)}
              className={inputClass(!!errors.categoryCode)}
              {...aria("categoryCode")}
            >
              <option value="">Selecciona una categoría</option>
              {categories?.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>

          <Field
            label="SubCategoría"
            htmlFor="subCategoryCode"
            required
            error={errors.subCategoryCode ?? subsError ?? undefined}
          >
            <select
              id="subCategoryCode"
              value={subCategoryCode}
              disabled={!categoryCode || loadingSubs}
              onChange={(e) => {
                setSubCategoryCode(e.target.value);
                setErrors((x) => ({ ...x, subCategoryCode: undefined }));
              }}
              className={inputClass(!!errors.subCategoryCode)}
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
            </select>
          </Field>
        </div>

        <fieldset className="space-y-4 rounded-md bg-stone-50 p-4">
          <legend className="px-1 text-xs font-medium uppercase tracking-wide text-stone-500">
            Auditoría (se registra tal como la ves)
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="DateAdded" htmlFor="dateAdded" error={errors.dateAdded}>
              <input id="dateAdded" readOnly value={audit.dateAdded} className={`${inputClass(!!errors.dateAdded)} font-mono`} />
            </Field>
            <Field label="AddedBy" htmlFor="addedBy" error={errors.addedBy}>
              <input id="addedBy" readOnly value={audit.addedBy} className={inputClass(!!errors.addedBy)} />
            </Field>
            <Field label="UpdatedDate" htmlFor="updatedDate" error={errors.updatedDate}>
              <input id="updatedDate" readOnly value={audit.updatedDate} className={`${inputClass(!!errors.updatedDate)} font-mono`} />
            </Field>
            <Field label="ModifiedBy" htmlFor="modifiedBy" error={errors.modifiedBy}>
              <input id="modifiedBy" readOnly value={audit.modifiedBy} className={inputClass(!!errors.modifiedBy)} />
            </Field>
          </div>
        </fieldset>

        <div className="flex justify-end gap-2">
          <Link href="/products" className={btn("secondary")}>
            Cancelar
          </Link>
          <button type="submit" disabled={busy} className={btn("primary")}>
            {busy ? "Guardando…" : editing ? "Guardar cambios" : "Crear producto"}
          </button>
        </div>
      </form>
    </div>
  );
}
