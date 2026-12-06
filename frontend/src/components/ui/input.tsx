import * as React from "react"

import { cn } from "@/lib/utils"

/** 16 px en móvil para que iOS no amplíe la página al enfocar. */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-md border border-input bg-card px-3 text-base text-foreground transition-[border-color,box-shadow] duration-150 ease-out outline-none placeholder:text-muted-foreground read-only:border-border read-only:bg-muted read-only:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/25 md:h-9 md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Input }
