import Link from "next/link";

import { Boton } from "@/components/ui/Boton";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { PARAM_BUSQUEDA, PARAM_SECTOR } from "@/lib/filtro-sector";
import {
  construirUrlBusqueda,
  ENCAJES_MINIMOS,
  hayFiltrosPropios,
  PARAM_ENCAJE_MINIMO,
  PARAM_HABILIDAD,
  RUTA_BUSQUEDA,
  urlSinHabilidad,
  type FiltrosBusqueda as Filtros,
} from "@/lib/filtros-busqueda";
import { estiloSector } from "@/lib/sectores";
import type { HabilidadDisponible, HabilidadExigida } from "@/server/queries/habilidades";

// Panel de filtros de la búsqueda. Es un formulario GET normal: sin JavaScript,
// los filtros acaban en la URL y de ahí los lee el servidor, así que el enlace
// se puede compartir y la paginación los conserva.
//
// El sector NO se elige aquí: vive en el desplegable de la barra superior, que
// filtra feed y búsqueda a la vez (docs/producto.md, decisión 9 de la guía
// visual). Aquí solo se arrastra como campo oculto para no perderlo.
export function FiltrosBusqueda({
  filtros,
  habilidadesDisponibles,
  habilidadesExigidas,
}: {
  filtros: Filtros;
  habilidadesDisponibles: HabilidadDisponible[];
  habilidadesExigidas: HabilidadExigida[];
}) {
  const codigosVisibles = new Set(habilidadesDisponibles.map((h) => h.codigo));
  // Habilidades exigidas que no están en la lista visible (porque son de otro
  // sector del que está filtrado). Viajan como campo oculto para que aplicar
  // los filtros no las borre a traición; se quitan con la ✕ de su chip.
  const exigidasOcultas = habilidadesExigidas.filter((h) => !codigosVisibles.has(h.codigo));

  const ambito = filtros.sector
    ? `Habilidades de ${estiloSector(filtros.sector).nombre}`
    : "Habilidades de los 4 sectores";

  return (
    <Tarjeta className="space-y-4">
      <form method="get" action={RUTA_BUSQUEDA} className="space-y-4">
        <h2 className="font-display text-base font-semibold text-slate-900">Filtrar la búsqueda</h2>

        {filtros.sector ? <input type="hidden" name={PARAM_SECTOR} value={filtros.sector} /> : null}
        {filtros.texto ? <input type="hidden" name={PARAM_BUSQUEDA} value={filtros.texto} /> : null}
        {exigidasOcultas.map((habilidad) => (
          <input key={habilidad.codigo} type="hidden" name={PARAM_HABILIDAD} value={habilidad.codigo} />
        ))}

        {habilidadesExigidas.length > 0 ? (
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-700">
              Exigidas ({habilidadesExigidas.length})
            </p>
            {/* Borde grueso y texto fuerte, como las pastillas de sector del
                registro: "esto ya está aplicado" tiene que notarse sin
                depender del matiz de gris, que a distancia de proyector no se
                distingue del de una casilla sin marcar. */}
            <ul className="flex flex-wrap gap-2">
              {habilidadesExigidas.map((habilidad) => (
                <li key={habilidad.codigo}>
                  <Link
                    href={urlSinHabilidad(filtros, habilidad.codigo)}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-slate-500 bg-slate-100 px-3 py-1.5 font-mono text-sm font-semibold text-slate-900 hover:bg-slate-200"
                  >
                    {habilidad.nombre}
                    <span aria-hidden className="text-slate-600">
                      ✕
                    </span>
                    <span className="sr-only">— quitar de la búsqueda</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <details open={filtros.habilidades.length > 0 || filtros.sector !== null}>
          <summary className="cursor-pointer text-sm font-medium text-slate-700">
            {ambito} ({habilidadesDisponibles.length})
          </summary>
          <fieldset className="mt-2">
            <legend className="sr-only">Habilidades que debe tener el formador</legend>
            {filtros.sector === null ? (
              <p className="mb-2 text-xs text-slate-600">
                Elige un sector en la barra de arriba para ver solo sus habilidades.
              </p>
            ) : null}
            {/* Con "todos los sectores" son 26: acotar el alto evita que el
                panel de filtros empuje los resultados fuera de la pantalla. */}
            <ul className="flex max-h-72 flex-wrap gap-2 overflow-y-auto">
              {habilidadesDisponibles.map((habilidad) => (
                <li key={habilidad.codigo}>
                  <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5">
                    <input
                      type="checkbox"
                      name={PARAM_HABILIDAD}
                      value={habilidad.codigo}
                      defaultChecked={filtros.habilidades.includes(habilidad.codigo)}
                      className="peer size-4 shrink-0 accent-brand-700"
                    />
                    <span className="font-mono text-sm text-slate-700 peer-checked:font-semibold peer-checked:text-slate-900">
                      {habilidad.nombre}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>
        </details>

        <div>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">Encaje mínimo</span>
            <select
              name={PARAM_ENCAJE_MINIMO}
              defaultValue={String(filtros.encajeMinimo)}
              className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-base text-slate-700"
            >
              {ENCAJES_MINIMOS.map((minimo) => (
                <option key={minimo} value={minimo}>
                  {minimo === 0 ? "Cualquiera" : `${minimo} % o más`}
                </option>
              ))}
            </select>
          </label>
          {habilidadesExigidas.length === 0 ? (
            <p className="mt-1 text-xs text-slate-500">
              Elige alguna habilidad para que el encaje mínimo tenga efecto: sin habilidades
              exigidas no hay porcentaje que comparar.
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Boton type="submit">Aplicar filtros</Boton>
          {hayFiltrosPropios(filtros) ? (
            <Link
              href={construirUrlBusqueda(filtros, {
                texto: "",
                habilidades: [],
                encajeMinimo: 0,
                pagina: 1,
              })}
              className="inline-flex min-h-11 items-center text-sm font-medium text-brand-700 hover:underline"
            >
              Quitar filtros
            </Link>
          ) : null}
        </div>
      </form>
    </Tarjeta>
  );
}
