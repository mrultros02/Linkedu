import Link from "next/link";

import type { Visitante } from "@/server/auth/session";
import { puedeActuar } from "@/server/auth/session";

// Puerta única de todas las acciones que piden cuenta: me gusta, comentar,
// conectar, seguir, escribir, postularse (docs/producto.md).
// Al invitado no se le desactiva el botón: se le invita a crear cuenta.
// Esto es solo la pantalla; las server actions vuelven a comprobarlo siempre.
type Props = {
  visitante: Visitante;
  /** Para qué era la acción: aparece en el registro como motivo. */
  motivo: string;
  /** Texto del enlace que ve el invitado. Por defecto, el mismo que la acción. */
  etiquetaInvitado?: string;
  children: React.ReactNode;
};

export function AccionConCuenta({ visitante, motivo, etiquetaInvitado, children }: Props) {
  if (puedeActuar(visitante)) return <>{children}</>;

  return (
    <Link
      href={`/registro?motivo=${encodeURIComponent(motivo)}`}
      className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-brand-700 hover:bg-brand-50 hover:underline"
    >
      {etiquetaInvitado ?? "Crea una cuenta para esto"}
    </Link>
  );
}
