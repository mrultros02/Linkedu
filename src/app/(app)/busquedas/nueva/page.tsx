// Publicar una búsqueda abierta (docs/producto.md: "Búsquedas publicadas").
//
// Solo empresas, verificadas o no: el distintivo decide a quién puedes
// escribir, no si puedes publicar. A quien no es empresa se le explica, no se
// le da un error, igual que en /busquedas.
import Link from "next/link";

import { BarraInferior } from "@/components/layout/BarraInferior";
import { BotonEnlace } from "@/components/ui/Boton";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { obtenerVisitante } from "@/server/auth/session";
import { obtenerOpcionesDeBusqueda } from "@/server/queries/busqueda-nueva";
import { obtenerRutaPerfilPropio } from "@/server/queries/perfil";

import { FormularioBusqueda } from "./FormularioBusqueda";

export const dynamic = "force-dynamic";

function SoloEmpresas() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
        Publicar una búsqueda
      </h1>
      <Tarjeta className="mt-4 space-y-3">
        <p className="text-slate-600">
          Las búsquedas las publican las empresas de formación. Si eres formador o creador de
          contenido, las verás en tu portada con tu porcentaje de encaje, y podrás postularte desde
          ahí.
        </p>
        <BotonEnlace href="/" variante="secundario">
          Ir a la portada
        </BotonEnlace>
      </Tarjeta>
      <BarraInferior />
    </main>
  );
}

export default async function PublicarBusqueda() {
  const visitante = await obtenerVisitante();
  if (visitante.tipo !== "usuario") return <SoloEmpresas />;

  const [opciones, rutaPerfilPropio] = await Promise.all([
    obtenerOpcionesDeBusqueda(visitante.usuario),
    obtenerRutaPerfilPropio(visitante.usuario),
  ]);
  if (opciones === null) return <SoloEmpresas />;

  return (
    <main className="mx-auto max-w-2xl px-4 py-6 pb-24 sm:px-6 lg:pb-6">
      <Link
        href="/busquedas"
        className="inline-flex min-h-11 items-center text-sm font-medium text-brand-700 hover:underline"
      >
        ← Mis búsquedas
      </Link>

      <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900">
        Publicar una búsqueda
      </h1>
      <p className="mt-1 text-slate-600">
        Aparecerá en la portada de los formadores de tu sector, con su porcentaje de encaje, y
        podrán postularse desde ahí.
      </p>

      <div className="mt-6">
        {opciones.sectores.length === 0 ? (
          <Tarjeta className="space-y-3">
            <p className="text-slate-600">
              Tu empresa no tiene ningún sector, y una búsqueda necesita uno: es lo que decide qué
              formadores la ven. Añade al menos uno en tu perfil y vuelve.
            </p>
            <BotonEnlace href="/editar-perfil" variante="secundario">
              Editar mi perfil
            </BotonEnlace>
          </Tarjeta>
        ) : (
          <FormularioBusqueda sectores={opciones.sectores} />
        )}
      </div>

      <BarraInferior rutaPerfilPropio={rutaPerfilPropio} />
    </main>
  );
}
