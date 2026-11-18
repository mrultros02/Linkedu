// Mis postulaciones y en qué estado está cada una (docs/producto.md: el
// profesional ve si la han visto, aceptado o descartado).
import Link from "next/link";

import { BarraInferior } from "@/components/layout/BarraInferior";
import { Avatar } from "@/components/ui/Avatar";
import { BotonEnlace } from "@/components/ui/Boton";
import { DistintivoVerificado } from "@/components/ui/DistintivoVerificado";
import { EtiquetaSector } from "@/components/ui/EtiquetaSector";
import { BarraEncaje } from "@/components/ui/IndicadorEncaje";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { textoEstadoPostulacion } from "@/lib/estado-postulacion";
import { fechaRelativa } from "@/lib/fecha-relativa";
import { obtenerVisitante } from "@/server/auth/session";
import { listarMisPostulaciones } from "@/server/queries/postulaciones";
import { obtenerRutaPerfilPropio } from "@/server/queries/perfil";

export const dynamic = "force-dynamic";

/** Pantalla de profesionales: a quien no lo es se le dice, no se le da un error. */
function SoloProfesionales() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">Mis postulaciones</h1>
      <Tarjeta className="mt-4 space-y-3">
        <p className="text-slate-600">
          A las búsquedas se postulan los formadores y creadores de contenido. Si tienes una cuenta
          de empresa, lo que buscas es quién se ha postulado a las tuyas.
        </p>
        <BotonEnlace href="/busquedas" variante="secundario">
          Ir a mis búsquedas
        </BotonEnlace>
      </Tarjeta>
      <BarraInferior />
    </main>
  );
}

export default async function MisPostulaciones() {
  const visitante = await obtenerVisitante();
  if (visitante.tipo !== "usuario") return <SoloProfesionales />;

  const [postulaciones, rutaPerfilPropio] = await Promise.all([
    listarMisPostulaciones(visitante.usuario),
    obtenerRutaPerfilPropio(visitante.usuario),
  ]);
  if (postulaciones === null) return <SoloProfesionales />;

  return (
    <main className="mx-auto max-w-2xl px-4 py-6 pb-24 sm:px-6 lg:pb-6">
      <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">Mis postulaciones</h1>
      <p className="mt-1 text-slate-600">
        En qué estado está cada una. El porcentaje es tu encaje de ahora, con las habilidades que
        tienes hoy en tu perfil.
      </p>

      {postulaciones.length === 0 ? (
        <Tarjeta className="mt-4 space-y-3">
          <p className="text-slate-600">
            Todavía no te has postulado a ninguna búsqueda. En tu portada aparecen las de tu sector
            con tu porcentaje de encaje.
          </p>
          <BotonEnlace href="/" variante="secundario">
            Ir a la portada
          </BotonEnlace>
        </Tarjeta>
      ) : (
        <ul className="mt-4 space-y-3">
          {postulaciones.map((postulacion) => {
            const estado = textoEstadoPostulacion(postulacion.estado);
            return (
              <li key={postulacion.id}>
                <Tarjeta className="space-y-3">
                  <div className="flex items-start gap-3">
                    <Avatar
                      nombre={postulacion.empresa.nombre}
                      foto={postulacion.empresa.foto}
                      sector={postulacion.busqueda.sector.codigo}
                      tamano="sm"
                      tipo="empresa"
                    />
                    <div className="min-w-0 flex-1">
                      <h2 className="font-display text-base font-semibold text-slate-900">
                        {postulacion.busqueda.titulo}
                      </h2>
                      <p className="flex items-center gap-1 text-sm text-slate-600">
                        <Link
                          href={`/empresa/${postulacion.empresa.id}`}
                          className="hover:underline"
                        >
                          {postulacion.empresa.nombre}
                        </Link>
                        {postulacion.empresa.verificada ? <DistintivoVerificado /> : null}
                      </p>
                    </div>
                    {estado ? (
                      <span
                        className={`${estado.clases} shrink-0 rounded-full px-2 py-0.5 text-xs font-medium`}
                      >
                        {estado.profesional}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <EtiquetaSector
                      codigo={postulacion.busqueda.sector.codigo}
                      nombre={postulacion.busqueda.sector.nombre}
                    />
                    {postulacion.busqueda.estado !== "ABIERTA" ? (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                        Búsqueda cerrada
                      </span>
                    ) : null}
                    <span className="text-xs text-slate-600">
                      Te postulaste {fechaRelativa(postulacion.creadoEn)}
                    </span>
                  </div>

                  {postulacion.encaje.porcentaje !== null ? (
                    <BarraEncaje porcentaje={postulacion.encaje.porcentaje} tamano="fino" />
                  ) : null}
                </Tarjeta>
              </li>
            );
          })}
        </ul>
      )}

      <BarraInferior rutaPerfilPropio={rutaPerfilPropio} />
    </main>
  );
}
