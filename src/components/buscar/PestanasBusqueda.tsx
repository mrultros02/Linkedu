import Link from "next/link";

import { urlDePestana, type FiltrosBusqueda, type TipoBusqueda } from "@/lib/filtros-busqueda";

// Qué se busca: formadores o empresas. Son dos enlaces, no un control de
// JavaScript: la pestaña vive en la URL como el resto de los filtros, así que
// se puede compartir y funciona sin scripts.
const PESTANAS: { tipo: TipoBusqueda; etiqueta: string }[] = [
  { tipo: "formadores", etiqueta: "Formadores" },
  { tipo: "empresas", etiqueta: "Empresas" },
];

export function PestanasBusqueda({ filtros }: { filtros: FiltrosBusqueda }) {
  return (
    <nav aria-label="Qué buscar" className="flex gap-1 rounded-lg bg-slate-100 p-1">
      {PESTANAS.map((pestana) => {
        const activa = filtros.tipo === pestana.tipo;
        return (
          <Link
            key={pestana.tipo}
            href={urlDePestana(filtros, pestana.tipo)}
            aria-current={activa ? "page" : undefined}
            className={`inline-flex min-h-11 flex-1 items-center justify-center rounded-md px-3 text-sm font-display font-semibold transition-colors ${
              activa ? "bg-white text-brand-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {pestana.etiqueta}
          </Link>
        );
      })}
    </nav>
  );
}
