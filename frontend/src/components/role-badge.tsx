import { ShieldCheckIcon, EyeIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Role } from "@/lib/types";

/** El rol se nota sin estorbar: texto + icono, sin depender del color. */
export function RoleBadge({ role }: { role: Role }) {
  const Icon = role === "admin" ? ShieldCheckIcon : EyeIcon;
  return (
    <Badge variant={role}>
      <Icon className="size-3" aria-hidden="true" />
      {role}
    </Badge>
  );
}
