import Link from "next/link";

import { BotonEnlace } from "@/components/ui/Boton";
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
  /** Texto del enlace o botón que ve el invitado. */
  etiquetaInvitado?: string;
  /**
   * "enlace" para las acciones secundarias (me gusta, comentar), para no
   * convertir el feed en una pared de botones. "boton" para la acción
   * importante de una tarjeta, como postularse a una búsqueda.
   */
  variante?: "enlace" | "boton";
  children: React.ReactNode;
};

export function AccionConCuenta({
  visitante,
  motivo,
  etiquetaInvitado,
  variante = "enlace",
  children,
}: Props) {
  if (puedeActuar(visitante)) return <>{children}</>;

  const destino = `/registro?motivo=${encodeURIComponent(motivo)}`;
  const texto = etiquetaInvitado ?? "Crea una cuenta para esto";

  if (variante === "boton") {
    return <BotonEnlace href={destino}>{texto}</BotonEnlace>;
  }

  return (
    <Link
      href={destino}
      className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-brand-700 hover:bg-brand-50 hover:underline"
    >
      {texto}
    </Link>
  );
}
