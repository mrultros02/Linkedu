import Link from "next/link";

import { Boton } from "@/components/ui/Boton";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { PARAM_BUSQUEDA, PARAM_SECTOR } from "@/lib/filtro-sector";
import {
  construirUrlBusqueda,
  hayFiltrosPropios,
  PARAM_TIPO,
  PARAM_VERIFICADAS,
  RUTA_BUSQUEDA,
  type FiltrosBusqueda,
} from "@/lib/filtros-busqueda";
import { estiloSector } from "@/lib/sectores";

// Filtros de la pestaña "Empresas". Mucho más corto que el de formadores: a
// una empresa no se le exigen habilidades, así que aquí no hay casillas de
// habilidad ni encaje mínimo. El sector sigue viniendo de la barra superior.
export function FiltrosEmpresas({ filtros }: { filtros: FiltrosBusqueda }) {
  const ambito = filtros.sector ? estiloSector(filtros.sector).nombre : "todos los sectores";

  return (
    <Tarjeta className="space-y-4">
      <form method="get" action={RUTA_BUSQUEDA} className="space-y-4">
        <h2 className="font-display text-base font-semibold text-slate-900">Filtrar empresas</h2>

        <input type="hidden" name={PARAM_TIPO} value="empresas" />
        {filtros.sector ? <input type="hidden" name={PARAM_SECTOR} value={filtros.sector} /> : null}
        {filtros.texto ? <input type="hidden" name={PARAM_BUSQUEDA} value={filtros.texto} /> : null}

        <p className="text-sm text-slate-600">
          Buscando en <strong className="font-semibold text-slate-900">{ambito}</strong>. El sector
          se cambia en la barra de arriba.
        </p>

        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            name={PARAM_VERIFICADAS}
            value="1"
            defaultChecked={filtros.soloVerificadas}
            className="peer size-4 shrink-0 accent-brand-700"
          />
          <span className="text-sm text-slate-700 peer-checked:font-semibold peer-checked:text-slate-900">
            Solo empresas verificadas
          </span>
        </label>
        <p className="text-xs text-slate-600">
          Una empresa verificada ha confirmado un correo de su propio dominio, y es la única que
          puede escribirte sin que tú des el primer paso.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <Boton type="submit">Aplicar filtros</Boton>
          {hayFiltrosPropios(filtros) ? (
            <Link
              href={construirUrlBusqueda(filtros, {
                texto: "",
                soloVerificadas: false,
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
