import type { Metadata } from "next";

import { BotonEnlace } from "@/components/ui/Boton";
import { Tarjeta } from "@/components/ui/Tarjeta";

export const metadata: Metadata = {
  title: "Sección pendiente – FormaLink",
};

// Las cuatro variantes del pie de la bienvenida, con el mismo cuerpo de
// texto: cambia solo el nombre de la sección en el título (docs/landing.md,
// bloque 7). Cualquier valor que no sea una de estas cuatro claves —o que no
// llegue ningún parámetro— cae en la variante genérica: esto es una
// página-aviso, no un callejón sin salida, así que nunca da error ni 404.
const NOMBRES_DE_SECCION: Record<string, string> = {
  contacto: "Contacto",
  privacidad: "Privacidad",
  terminos: "Términos de uso",
  cookies: "Cookies",
};

export default async function PaginaLegalPendiente({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const clave = Array.isArray(params.seccion) ? params.seccion[0] : params.seccion;
  const nombre = (clave && NOMBRES_DE_SECCION[clave]) || "Esta sección";

  return (
    <Tarjeta>
      <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
        {nombre} — todavía no disponible
      </h1>
      <p className="mt-4 text-base text-slate-600">
        Estamos construyendo FormaLink por partes y esta sección no tiene contenido todavía. No
        es un error: aquí no falta nada, es que aún no hemos llegado. Vuelve más adelante.
      </p>
      <BotonEnlace href="/" className="mt-6 w-full">
        Volver a la portada
      </BotonEnlace>
    </Tarjeta>
  );
}
