// Mis conversaciones (docs/producto.md: mensajería interna, sin tiempo real).
// El invitado no llega aquí: no puede escribir ni leer mensajes, así que se
// le invita a crear cuenta en vez de enseñarle una pantalla vacía.
import Link from "next/link";

import { BarraInferior } from "@/components/layout/BarraInferior";
import { ListaConversaciones } from "@/components/mensajes/ListaConversaciones";
import { BotonEnlace } from "@/components/ui/Boton";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { obtenerVisitante } from "@/server/auth/session";
import { listarConversaciones } from "@/server/queries/mensajes";
import { obtenerRutaPerfilPropio } from "@/server/queries/perfil";

export const dynamic = "force-dynamic";

export default async function Mensajes({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [visitante, params] = await Promise.all([obtenerVisitante(), searchParams]);

  if (visitante.tipo !== "usuario") {
    return (
      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">Mensajes</h1>
        <Tarjeta className="mt-4 space-y-3">
          <p className="text-slate-600">
            Los mensajes son para quien tiene cuenta: así nadie recibe mensajes de perfiles
            anónimos.
          </p>
          <BotonEnlace href="/registro?motivo=escribir">Crear cuenta para escribir</BotonEnlace>
        </Tarjeta>
        <BarraInferior />
      </main>
    );
  }

  const bruto = params.error;
  const error = (Array.isArray(bruto) ? bruto[0] : bruto)?.slice(0, 300);

  const [conversaciones, rutaPerfilPropio] = await Promise.all([
    listarConversaciones(visitante.usuario),
    obtenerRutaPerfilPropio(visitante.usuario),
  ]);

  return (
    <main className="mx-auto max-w-2xl px-4 py-6 pb-24 sm:px-6 lg:pb-6">
      <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">Mensajes</h1>
      {/* Sin conversaciones no se dice "0 conversaciones": el estado vacío de
          abajo ya lo cuenta, y con palabras que además dicen qué hacer. */}
      {conversaciones.length > 0 ? (
        <p className="mt-1 text-slate-600">
          {conversaciones.length === 1 ? "1 conversación" : `${conversaciones.length} conversaciones`}
        </p>
      ) : null}

      {error ? (
        <Tarjeta className="mt-4 border-error-700/20 bg-error-50">
          <p role="alert" className="text-sm text-error-700">
            {error}
          </p>
          <p className="mt-2 text-sm text-slate-600">
            <Link href="/buscar" className="font-medium text-brand-700 hover:underline">
              Volver a la búsqueda
            </Link>
          </p>
        </Tarjeta>
      ) : null}

      <div className="mt-4">
        <ListaConversaciones conversaciones={conversaciones} />
      </div>

      <BarraInferior rutaPerfilPropio={rutaPerfilPropio} />
    </main>
  );
}
