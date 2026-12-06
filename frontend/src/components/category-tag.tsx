import { cn } from "@/lib/utils";

/** Departamentos con color propio; cualquier otro código usa el neutro (ver globals.css). */
const KNOWN = ["BEB", "LAC", "LIM", "PAN", "SNK"];

/** Valor de `data-dept` para un código de categoría. */
export const deptOf = (code: string) => (KNOWN.includes(code) ? code : "OTHER");

/**
 * Etiqueta de departamento: el mismo componente en el listado, el detalle y el formulario.
 * `tint` (reposo) y `solid` (activo: fila resaltada, detalle, categoría elegida).
 * El color nunca va solo: el código de la categoría siempre está escrito.
 */
export function CategoryTag({
  code,
  tone = "tint",
  highlightOnRowHover = false,
  className,
}: {
  code: string;
  tone?: "tint" | "solid";
  /** En el listado, la etiqueta se rellena cuando la fila (`group/row`) tiene el puntero o el foco. */
  highlightOnRowHover?: boolean;
  className?: string;
}) {
  return (
    <span
      data-dept={deptOf(code)}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm px-1.5 py-0.5 text-xs font-semibold leading-4 tracking-wide transition-colors duration-150 ease-out",
        tone === "solid" ? "bg-dept text-white" : "bg-dept-tint text-dept-ink",
        highlightOnRowHover && "group-hover/row:bg-dept group-hover/row:text-white group-focus-within/row:bg-dept group-focus-within/row:text-white",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-2 rounded-[2px] transition-colors duration-150 ease-out",
          tone === "solid" ? "bg-white" : "bg-dept",
          highlightOnRowHover && "group-hover/row:bg-white group-focus-within/row:bg-white",
        )}
      />
      {code}
    </span>
  );
}
