import { Paginacion } from "@/components/feed/Paginacion";
import { TarjetaPublicacion } from "@/components/feed/TarjetaPublicacion";
import { Tarjeta } from "@/components/ui/Tarjeta";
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

  return (
    <div className="space-y-4">
      {resultado.publicaciones.map((publicacion) => (
        <TarjetaPublicacion key={publicacion.id} publicacion={publicacion} visitante={visitante} />
      ))}
      <Paginacion pagina={resultado.pagina} totalPaginas={resultado.totalPaginas} sector={sector} />
    </div>
  );
}
