// Mis búsquedas publicadas, con cuántas personas se han postulado a cada una.
// Es la puerta al paso 5 del flujo principal: "la empresa ve la postulación".
import Link from "next/link";

import { BarraInferior } from "@/components/layout/BarraInferior";
import { BotonEnlace } from "@/components/ui/Boton";
import { EtiquetaSector } from "@/components/ui/EtiquetaSector";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { nombreModalidad } from "@/lib/modalidades";
import { obtenerVisitante } from "@/server/auth/session";
import { listarBusquedasDeEmpresa } from "@/server/queries/postulaciones";
import { obtenerRutaPerfilPropio } from "@/server/queries/perfil";

export const dynamic = "force-dynamic";

/** Pantalla solo de empresas: a quien no lo es se le dice, no se le da un error. */
function SoloEmpresas() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">Mis búsquedas</h1>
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

export default async function MisBusquedas() {
  const visitante = await obtenerVisitante();
  if (visitante.tipo !== "usuario") return <SoloEmpresas />;

  const [busquedas, rutaPerfilPropio] = await Promise.all([
    listarBusquedasDeEmpresa(visitante.usuario),
    obtenerRutaPerfilPropio(visitante.usuario),
  ]);
  if (busquedas === null) return <SoloEmpresas />;

  return (
    <main className="mx-auto max-w-2xl px-4 py-6 pb-24 sm:px-6 lg:pb-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Mis búsquedas
        </h1>
        <BotonEnlace href="/busquedas/nueva">Publicar una búsqueda</BotonEnlace>
      </div>
      <p className="mt-1 text-slate-600">
        Quién se ha postulado a cada una, ordenado por encaje. Pendiente es quien espera respuesta:
        hasta que la aceptas o la descartas.
      </p>

      {busquedas.length === 0 ? (
        <Tarjeta className="mt-4 space-y-3">
          <p className="text-slate-600">
            Todavía no has publicado ninguna búsqueda. Cuando publiques una, aparecerá aquí con sus
            postulaciones, y en la portada de los formadores de tu sector con su encaje.
          </p>
          <BotonEnlace href="/busquedas/nueva">Publicar una búsqueda</BotonEnlace>
        </Tarjeta>
      ) : (
        <ul className="mt-4 space-y-3">
          {busquedas.map((busqueda) => (
            <li key={busqueda.id}>
              <Link
                href={`/busquedas/${busqueda.id}`}
                className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-card transition-shadow duration-200 hover:shadow-card-hover hover:bg-slate-50 sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    {busqueda.titulo}
                  </h2>
                  {busqueda.pendientes > 0 ? (
                    <span className="shrink-0 rounded-full bg-brand-700 px-2 py-0.5 text-xs font-semibold text-white">
                      {busqueda.pendientes}
                      <span className="sr-only"> postulaciones pendientes de decidir</span>
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <EtiquetaSector codigo={busqueda.sector.codigo} nombre={busqueda.sector.nombre} />
                  {busqueda.modalidad ? (
                    <span className="text-xs font-medium uppercase tracking-wide text-slate-600">
                      {nombreModalidad(busqueda.modalidad)}
                    </span>
                  ) : null}
                  {busqueda.estado !== "ABIERTA" ? (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                      Cerrada
                    </span>
                  ) : null}
                </div>

                <p className="pt-2 text-sm font-medium text-slate-700">
                  {busqueda.totalPostulaciones === 1
                    ? "1 postulación"
                    : `${busqueda.totalPostulaciones} postulaciones`}
                  {busqueda.pendientes > 0 ? (
                    <span className="font-semibold text-brand-700">
                      {" · "}
                      {busqueda.pendientes === 1
                        ? "1 pendiente de decidir"
                        : `${busqueda.pendientes} pendientes de decidir`}
                    </span>
                  ) : null}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <BarraInferior rutaPerfilPropio={rutaPerfilPropio} />
    </main>
  );
}
