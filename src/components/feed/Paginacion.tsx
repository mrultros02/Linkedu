import Link from "next/link";

import { PARAM_PAGINA, PARAM_SECTOR } from "@/lib/filtro-sector";
import type { CodigoSector } from "@/lib/sectores";

// Paginación del feed (20 por página, VENTANA.porPagina). Conserva el sector
// elegido al cambiar de página.
export function Paginacion({
  pagina,
  totalPaginas,
  sector,
}: {
  pagina: number;
  totalPaginas: number;
  sector: CodigoSector | null;
}) {
  if (totalPaginas <= 1) return null;

  function href(numero: number): string {
    const params = new URLSearchParams();
    if (sector) params.set(PARAM_SECTOR, sector);
    params.set(PARAM_PAGINA, String(numero));
    return `/?${params.toString()}`;
  }

  return (
    <nav aria-label="Paginación del feed" className="flex items-center justify-between pt-2">
      {pagina > 1 ? (
        <Link href={href(pagina - 1)} className="text-sm font-medium text-brand-700 hover:underline">
          ← Anterior
        </Link>
      ) : (
        <span />
      )}
      <p className="text-sm text-slate-500">
        Página {pagina} de {totalPaginas}
      </p>
      {pagina < totalPaginas ? (
        <Link href={href(pagina + 1)} className="text-sm font-medium text-brand-700 hover:underline">
          Siguiente →
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
