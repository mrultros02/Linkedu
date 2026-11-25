// Portada: el feed social en dos columnas (docs/producto.md).
// Izquierda, ancha: compositor y feed. Derecha: mi perfil arriba (o la
// invitación a registrarse si soy invitado) y las sugerencias debajo.
// Una sola columna y barra inferior en móvil.
import { BarraInferior } from "@/components/layout/BarraInferior";
import { Bienvenida } from "@/components/landing/Bienvenida";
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
  // Aquí se abre la puerta (docs/landing.md): quien no tiene sesión ni modo
  // invitado ya no va a /entrar, ve la bienvenida. El modo invitado no
  // cambia: su cookie hace que `visitante.tipo` sea "invitado", no
  // "anonimo", así que sigue entrando directo al feed de abajo.
  if (visitante.tipo === "anonimo") return <Bienvenida />;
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
    // Un solo punto de corte (`lg:`, 1024px) para las dos columnas. Antes
    // había dos (`lg:` y `min-[1180px]:`) sobre la misma propiedad y, como
    // Tailwind 4 genera la variante nombrada DESPUÉS de la arbitraria, la de
    // dos columnas ganaba siempre: la columna derecha nunca llegaba a su
    // sitio ni en una pantalla de 1900px. Ver docs/decisiones-tecnicas.md.
    <main className="mx-auto max-w-6xl px-4 py-6 pb-24 sm:px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start lg:gap-6 lg:pb-6">
      <h1 className="sr-only">Portada de FormaLink</h1>

      {/* Dos niveles de espaciado (guía visual, sección 5): `space-y-6` entre
          bloques de distinta naturaleza —compositor y feed, mi perfil y las
          sugerencias— y `space-y-4` dentro de cada uno, entre elementos de la
          misma lista. Antes todo era `space-y-4` y nada separaba una cosa de
          otra. */}
      <div className="min-w-0 space-y-6">
        <Compositor visitante={visitante} />
        <Feed resultado={feed} visitante={visitante} sector={sector} />
      </div>

      <aside className="hidden space-y-6 lg:sticky lg:top-20 lg:block">
        <ColumnaPerfilPropio
          visitante={visitante}
          resumen={resumenPerfil}
          rutaPerfilPropio={rutaPerfilPropio}
        />
        {visitante.tipo === "usuario" ? <ColumnaSugerencias sugerencias={sugerencias} /> : null}
      </aside>

      <BarraInferior rutaPerfilPropio={rutaPerfilPropio} />
    </main>
  );
}
