import { cn } from "@/lib/utils"

/** Marcador de carga. La animación se apaga con prefers-reduced-motion (regla global). */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-muted", className)}
      {...props}
    />
  )
}

export { Skeleton }
