"use client";

import { useSearchParams } from "next/navigation";

import { SelectorSectorBarra } from "@/components/layout/SelectorSectorBarra";
import { PARAM_BUSQUEDA, PARAM_SECTOR } from "@/lib/filtro-sector";
import { esCodigoSector } from "@/lib/sectores";

// Buscador global: el texto lleva a la búsqueda; el desplegable filtra la
// pantalla en la que estés. El sector elegido se arrastra a la búsqueda.
// Lee la URL en el cliente porque los layouts de Next no reciben los parámetros.
export function BuscadorGlobal() {
  const params = useSearchParams();
  const sectorBruto = params.get(PARAM_SECTOR);
  const sector = esCodigoSector(sectorBruto) ? sectorBruto : null;
  const texto = params.get(PARAM_BUSQUEDA) ?? "";

  return (
    <div className="flex flex-1 items-center gap-2">
      <form action="/buscar" className="flex flex-1 items-center">
        {sector ? <input type="hidden" name={PARAM_SECTOR} value={sector} /> : null}
        <label className="w-full">
          <span className="sr-only">Buscar formadores, empresas o habilidades</span>
          <input
            type="search"
            name={PARAM_BUSQUEDA}
            defaultValue={texto}
            placeholder="Buscar formadores, empresas o habilidades"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400"
          />
        </label>
      </form>
      <SelectorSectorBarra sector={sector} />
    </div>
  );
}
