"use client";

import { useSearchParams } from "next/navigation";

import { SelectorSectorBarra } from "@/components/layout/SelectorSectorBarra";
import { PARAM_BUSQUEDA, PARAM_SECTOR } from "@/lib/filtro-sector";
import { PARAM_ENCAJE_MINIMO, PARAM_HABILIDAD } from "@/lib/filtros-busqueda";
import { esCodigoSector } from "@/lib/sectores";

// Buscador global: el texto lleva a la búsqueda; el desplegable filtra la
// pantalla en la que estés. El sector elegido se arrastra a la búsqueda.
// Lee la URL en el cliente porque los layouts de Next no reciben los parámetros.
//
// Busca formadores por nombre y titular (decisión de producto): las empresas se
// encuentran desde el feed y las sugerencias, no desde aquí. Las habilidades se
// exigen con las casillas de /buscar, que es lo que alimenta el encaje; este
// campo arrastra las que ya estuvieran puestas para no borrarlas al escribir.
export function BuscadorGlobal() {
  const params = useSearchParams();
  const sectorBruto = params.get(PARAM_SECTOR);
  const sector = esCodigoSector(sectorBruto) ? sectorBruto : null;
  const texto = params.get(PARAM_BUSQUEDA) ?? "";
  // Sin repetidos: la URL puede traer el mismo código dos veces y dos campos
  // ocultos iguales no añaden nada.
  const habilidades = [...new Set(params.getAll(PARAM_HABILIDAD))];
  const encajeMinimo = params.get(PARAM_ENCAJE_MINIMO);

  return (
    <div className="flex flex-1 items-center gap-2">
      <form action="/buscar" className="flex flex-1 items-center">
        {sector ? <input type="hidden" name={PARAM_SECTOR} value={sector} /> : null}
        {habilidades.map((codigo) => (
          <input key={codigo} type="hidden" name={PARAM_HABILIDAD} value={codigo} />
        ))}
        {encajeMinimo ? (
          <input type="hidden" name={PARAM_ENCAJE_MINIMO} value={encajeMinimo} />
        ) : null}
        <label className="w-full">
          <span className="sr-only">Buscar formadores por nombre o titular</span>
          <input
            type="search"
            name={PARAM_BUSQUEDA}
            defaultValue={texto}
            placeholder="Buscar formadores por nombre o titular"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400"
          />
        </label>
      </form>
      <SelectorSectorBarra sector={sector} />
    </div>
  );
}
