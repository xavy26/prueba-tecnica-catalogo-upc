import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { CircleAlertIcon, CircleCheckIcon, InfoIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * Aviso en línea. El significado nunca depende solo del color: lleva icono y texto.
 * `error` usa role="alert"; `success` e `info`, role="status".
 */
const alertVariants = cva(
  "flex w-full items-start gap-2.5 rounded-md border px-3.5 py-3 text-sm leading-snug",
  {
    variants: {
      variant: {
        error: "border-destructive/30 bg-destructive-tint text-destructive",
        success: "border-success/30 bg-success-tint text-success",
        info: "border-border bg-info-tint text-foreground",
      },
    },
    defaultVariants: { variant: "error" },
  }
)

const icons = {
  error: CircleAlertIcon,
  success: CircleCheckIcon,
  info: InfoIcon,
} as const

function Alert({
  className,
  variant = "error",
  children,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  const kind = variant ?? "error"
  const Icon = icons[kind]
  return (
    <div
      data-slot="alert"
      role={kind === "error" ? "alert" : "status"}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1 [&_a]:font-medium [&_a]:underline [&_button]:font-medium [&_button]:underline">
        {children}
      </div>
    </div>
  )
}

export { Alert }
