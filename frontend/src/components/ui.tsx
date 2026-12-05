import type { ReactNode } from "react";

type Variant = "primary" | "secondary" | "danger" | "ghost";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md px-3.5 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-white hover:bg-teal-800",
  secondary: "border border-stone-300 bg-white text-stone-800 hover:bg-stone-100",
  danger: "bg-red-700 text-white hover:bg-red-800",
  ghost: "text-stone-700 hover:bg-stone-200/70",
};

/** Clases de botón; sirve también para <Link>. */
export const btn = (variant: Variant = "secondary") => `${base} ${variants[variant]}`;

export const inputClass = (invalid = false) =>
  `block w-full rounded-md border bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 [&[readonly]]:bg-stone-100 [&[readonly]]:text-stone-600 ${
    invalid ? "border-red-600" : "border-stone-300"
  }`;

export function Alert({
  kind = "error",
  children,
}: {
  kind?: "error" | "success" | "info";
  children: ReactNode;
}) {
  const styles = {
    error: "border-red-200 bg-red-50 text-red-900",
    success: "border-emerald-200 bg-emerald-50 text-emerald-900",
    info: "border-stone-200 bg-stone-100 text-stone-800",
  };
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={`rounded-md border px-3.5 py-2.5 text-sm ${styles[kind]}`}
    >
      {children}
    </div>
  );
}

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
      <label htmlFor={htmlFor} className="block text-sm font-medium text-stone-800">
        {label}
        {required && <span className="text-red-700"> *</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-stone-500">{hint}</p>}
      {error && (
        <p id={`${htmlFor}-error`} className="text-xs font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function RoleBadge({ role }: { role: "admin" | "manager" }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
        role === "admin" ? "bg-teal-100 text-teal-900" : "bg-amber-100 text-amber-900"
      }`}
    >
      {role}
    </span>
  );
}
