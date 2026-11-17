"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

import { CODIGOS_SECTOR, estiloSector } from "@/lib/sectores";
import { PARAM_SECTOR } from "@/lib/filtro-sector";

// Desplegable de sector de la barra superior. Al cambiarlo se recarga la página
// actual con ?sector=..., así el mismo valor filtra el feed y la búsqueda.
// "Todos" es la ausencia del parámetro.
export function SelectorSectorBarra({ sector }: { sector: string | null }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [navegando, empezar] = useTransition();

  function cambiar(valor: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (valor) params.set(PARAM_SECTOR, valor);
    else params.delete(PARAM_SECTOR);

    const consulta = params.toString();
    empezar(() => router.push(consulta ? `${pathname}?${consulta}` : pathname));
  }

  return (
    <label className="flex items-center gap-2">
      <span className="sr-only">Filtrar por sector</span>
      <select
        value={sector ?? ""}
        onChange={(evento) => cambiar(evento.target.value)}
        disabled={navegando}
        className="min-h-11 max-w-[9.5rem] rounded-lg border border-slate-300 bg-white px-2 py-2 text-base text-slate-700 disabled:opacity-60 sm:max-w-none"
      >
        <option value="">Todos los sectores</option>
        {CODIGOS_SECTOR.map((codigo) => (
          <option key={codigo} value={codigo}>
            {estiloSector(codigo).nombre}
          </option>
        ))}
      </select>
    </label>
  );
}
