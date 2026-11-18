import Link from "next/link";

import { TarjetaProfesional } from "@/components/buscar/TarjetaProfesional";
import { Paginacion } from "@/components/ui/Paginacion";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { construirUrlBusqueda, type FiltrosBusqueda } from "@/lib/filtros-busqueda";
import type { Visitante } from "@/server/auth/session";
import type { ResultadoBusquedaProfesionales } from "@/server/queries/buscar-profesionales";

// Resultados de la búsqueda, con sus estados vacíos. Cada estado vacío dice
// qué filtro está dejando la lista a cero y ofrece el enlace para soltarlo:
// "no hay resultados" a secas obliga a adivinar.
export function ResultadosBusqueda({
  resultado,
  filtros,
  visitante,
}: {
  resultado: ResultadoBusquedaProfesionales;
  filtros: FiltrosBusqueda;
  visitante: Visitante;
}) {
  const exigidas = resultado.habilidadesExigidas.length;

  const criterio =
    exigidas > 0
      ? `Ordenados por encaje con ${exigidas === 1 ? "la habilidad exigida" : `las ${exigidas} habilidades exigidas`}.`
      : "Ordenados por nombre. Exige alguna habilidad para ordenarlos por encaje.";

  return (
    <section className="space-y-6" aria-labelledby="titulo-resultados">
      <div className="space-y-1">
        <h2 id="titulo-resultados" className="font-display text-xl font-bold text-slate-900">
          {resultado.total === 1 ? "1 formador" : `${resultado.total} formadores`}
        </h2>
        {/* Explicar el orden de una lista vacía es ruido: no hay nada que
            ordenar, y lo que hace falta ahí es el estado vacío de abajo. */}
        {resultado.total > 0 ? <p className="text-sm text-slate-600">{criterio}</p> : null}
        {resultado.topeAlcanzado ? (
          <p className="text-xs text-slate-500">
            Se han comparado los primeros perfiles que cumplen los filtros. Acota más para no
            dejarte a nadie fuera.
          </p>
        ) : null}
      </div>

      {resultado.total === 0 ? (
        <Tarjeta className="space-y-3">
          {resultado.descartadosPorEncaje > 0 ? (
            <>
              <p className="text-slate-600">
                {resultado.descartadosPorEncaje === 1
                  ? "Hay 1 formador que cumple los filtros, pero no llega"
                  : `Hay ${resultado.descartadosPorEncaje} formadores que cumplen los filtros, pero ninguno llega`}{" "}
                al {filtros.encajeMinimo} % de encaje.
              </p>
              <Link
                href={construirUrlBusqueda(filtros, { encajeMinimo: 0, pagina: 1 })}
                className="inline-flex min-h-11 items-center text-sm font-medium text-brand-700 hover:underline"
              >
                Quitar el encaje mínimo
              </Link>
            </>
          ) : (
            <p className="text-slate-600">
              Ningún formador cumple estos filtros. Prueba a quitar alguna habilidad exigida, a
              cambiar el sector en la barra de arriba o a buscar sin texto.
            </p>
          )}
        </Tarjeta>
      ) : (
        <div className="space-y-4">
          {resultado.profesionales.map((profesional) => (
            <TarjetaProfesional
              key={profesional.id}
              profesional={profesional}
              visitante={visitante}
              puedeEscribir={resultado.puedeEscribirATodos}
            />
          ))}
          <Paginacion
            pagina={resultado.pagina}
            totalPaginas={resultado.totalPaginas}
            href={(numero) => construirUrlBusqueda(filtros, { pagina: numero })}
            etiqueta="Paginación de los resultados"
          />
        </div>
      )}
    </section>
  );
}
