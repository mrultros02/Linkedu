// Portada: el feed social en tres columnas (docs/producto.md).
// Izquierda: mi perfil (o invitación a registrarse). Centro: compositor y
// feed con los 4 tipos de publicación. Derecha: sugerencias de mi sector.
// Una sola columna y barra inferior en móvil.
import { BarraInferior } from "@/components/layout/BarraInferior";
import { ColumnaPerfilPropio } from "@/components/feed/ColumnaPerfilPropio";
import { ColumnaSugerencias } from "@/components/feed/ColumnaSugerencias";
import { Compositor } from "@/components/feed/Compositor";
import { Feed } from "@/components/feed/Feed";
import { paginaDeParametros, sectorDeParametros } from "@/lib/filtro-sector";
import { obtenerVisitante } from "@/server/auth/session";
import { obtenerFeed } from "@/server/queries/feed";
import { obtenerResumenPerfilPropio, obtenerRutaPerfilPropio } from "@/server/queries/perfil";
import { obtenerSugerencias } from "@/server/queries/sugerencias";

export const dynamic = "force-dynamic";

export default async function Portada({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [visitante, params] = await Promise.all([obtenerVisitante(), searchParams]);
  const sector = sectorDeParametros(params);
  const pagina = paginaDeParametros(params);
  const usuario = visitante.tipo === "usuario" ? visitante.usuario : null;

  const [feed, resumenPerfil, sugerencias, rutaPerfilPropio] = await Promise.all([
    obtenerFeed({ visitante, sector, pagina }),
    usuario ? obtenerResumenPerfilPropio(usuario) : Promise.resolve(null),
    obtenerSugerencias(usuario),
    usuario ? obtenerRutaPerfilPropio(usuario) : Promise.resolve(null),
  ]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 pb-24 sm:px-6 lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start lg:gap-6 lg:pb-6 min-[1180px]:grid-cols-[240px_minmax(0,1fr)_300px]">
      <h1 className="sr-only">Portada de FormaLink</h1>

      <aside className="hidden lg:sticky lg:top-20 lg:block">
        <ColumnaPerfilPropio visitante={visitante} resumen={resumenPerfil} />
      </aside>

      <div className="min-w-0 space-y-4">
        <Compositor visitante={visitante} />
        <Feed resultado={feed} visitante={visitante} sector={sector} />
      </div>

      {/* 1180px y no xl (1280px): un proyector de 1280x720 con la barra del
          navegador cae por debajo, y aquí vive el indicador de encaje. */}
      <aside className="hidden min-[1180px]:sticky min-[1180px]:top-20 min-[1180px]:block">
        {visitante.tipo === "usuario" ? <ColumnaSugerencias sugerencias={sugerencias} /> : null}
      </aside>

      <BarraInferior rutaPerfilPropio={rutaPerfilPropio} />
    </main>
  );
}
