import Link from "next/link";

import { TarjetaEmpresa } from "@/components/buscar/TarjetaEmpresa";
import { Paginacion } from "@/components/ui/Paginacion";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { construirUrlBusqueda, type FiltrosBusqueda } from "@/lib/filtros-busqueda";
import type { ResultadoBusquedaEmpresas } from "@/server/queries/buscar-empresas";

export function ResultadosEmpresas({
  resultado,
  filtros,
}: {
  resultado: ResultadoBusquedaEmpresas;
  filtros: FiltrosBusqueda;
}) {
  return (
    <section className="space-y-6" aria-labelledby="titulo-resultados">
      <div className="space-y-1">
        <h2 id="titulo-resultados" className="font-display text-xl font-bold text-slate-900">
          {resultado.total === 1 ? "1 empresa" : `${resultado.total} empresas`}
        </h2>
        {/* Igual que en la pestaña de formadores: con cero resultados no se
            explica un orden que no se aplica a nada. */}
        {resultado.total > 0 ? (
          <p className="text-sm text-slate-600">
            Primero las que tienen búsquedas abiertas: es donde puedes postularte hoy.
          </p>
        ) : null}
        {resultado.topeAlcanzado ? (
          <p className="text-xs text-slate-500">
            Se han comparado las primeras empresas que cumplen los filtros. Acota más para no
            dejarte ninguna fuera.
          </p>
        ) : null}
      </div>

      {resultado.total === 0 ? (
        <Tarjeta className="space-y-3">
          <p className="text-slate-600">
            {filtros.soloVerificadas
              ? "Ninguna empresa verificada cumple estos filtros."
              : "Ninguna empresa cumple estos filtros. Prueba a cambiar el sector en la barra de arriba o a buscar sin texto."}
          </p>
          {filtros.soloVerificadas ? (
            <Link
              href={construirUrlBusqueda(filtros, { soloVerificadas: false, pagina: 1 })}
              className="inline-flex min-h-11 items-center text-sm font-medium text-brand-700 hover:underline"
            >
              Incluir también las no verificadas
            </Link>
          ) : null}
        </Tarjeta>
      ) : (
        <div className="space-y-4">
          {resultado.empresas.map((empresa) => (
            <TarjetaEmpresa key={empresa.id} empresa={empresa} />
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
