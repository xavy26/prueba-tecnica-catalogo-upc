"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/providers";

export default function Home() {
  const router = useRouter();
  const { user, ready } = useAuth();

  useEffect(() => {
    if (ready) router.replace(user ? "/products" : "/login");
  }, [ready, user, router]);

  return <p className="p-8 text-sm text-muted-foreground" role="status">
      Cargando…
    </p>;
}
