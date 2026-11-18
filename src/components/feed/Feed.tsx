import { TarjetaPublicacion } from "@/components/feed/TarjetaPublicacion";
import { Paginacion } from "@/components/ui/Paginacion";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { PARAM_PAGINA, PARAM_SECTOR } from "@/lib/filtro-sector";
import type { CodigoSector } from "@/lib/sectores";
import type { ResultadoFeed } from "@/server/queries/feed";
import type { Visitante } from "@/server/auth/session";

// Estado vacío incluido (docs/producto.md: "Muestra siempre estados de
// carga, vacío y error").
export function Feed({
  resultado,
  visitante,
  sector,
}: {
  resultado: ResultadoFeed;
  visitante: Visitante;
  sector: CodigoSector | null;
}) {
  if (resultado.publicaciones.length === 0) {
    return (
      <Tarjeta>
        <p className="text-slate-600">
          {sector
            ? "Todavía no hay publicaciones de este sector. Prueba a quitar el filtro o vuelve más tarde."
            : "Todavía no hay publicaciones que mostrar."}
        </p>
      </Tarjeta>
    );
  }

  // Al cambiar de página se conserva el sector elegido en la barra superior.
  function href(numero: number): string {
    const params = new URLSearchParams();
    if (sector) params.set(PARAM_SECTOR, sector);
    params.set(PARAM_PAGINA, String(numero));
    return `/?${params.toString()}`;
  }

  return (
    <div className="space-y-4">
      {resultado.publicaciones.map((publicacion) => (
        <TarjetaPublicacion key={publicacion.id} publicacion={publicacion} visitante={visitante} />
      ))}
      <Paginacion
        pagina={resultado.pagina}
        totalPaginas={resultado.totalPaginas}
        href={href}
        etiqueta="Paginación del feed"
      />
    </div>
  );
}
