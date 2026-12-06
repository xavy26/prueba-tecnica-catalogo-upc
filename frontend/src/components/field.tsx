import { CircleAlertIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";

/** Etiqueta + control + ayuda o error. El error lleva id `${htmlFor}-error` (lo usa aria-describedby). */
export function Field({
  label,
  htmlFor,
  error,
  hint,
  required,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>
        {label}
        {required && (
          <span className="text-destructive" aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </Label>
      {children}
      {hint && !error && <p className="text-xs leading-snug text-muted-foreground">{hint}</p>}
      {error && (
        <p id={`${htmlFor}-error`} className="flex items-start gap-1.5 text-sm font-medium leading-snug text-destructive">
          <CircleAlertIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}
