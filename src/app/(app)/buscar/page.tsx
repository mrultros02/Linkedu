// Búsqueda con encaje (docs/producto.md): profesionales por sector y
// habilidades, ordenados por encaje, con filtro opcional de encaje mínimo.
// Es el paso 2 del flujo principal: la empresa busca un formador.
//
// El cálculo del encaje no se repite aquí: lo hace `buscarProfesionales` con
// `calcularEncaje`, el mismo que el feed y las sugerencias.
import { FiltrosBusqueda } from "@/components/buscar/FiltrosBusqueda";
import { FiltrosEmpresas } from "@/components/buscar/FiltrosEmpresas";
import { PestanasBusqueda } from "@/components/buscar/PestanasBusqueda";
import { ResultadosBusqueda } from "@/components/buscar/ResultadosBusqueda";
import { ResultadosEmpresas } from "@/components/buscar/ResultadosEmpresas";
import { BarraInferior } from "@/components/layout/BarraInferior";
import { filtrosDeParametros } from "@/lib/filtros-busqueda";
import { estiloSector } from "@/lib/sectores";
import { obtenerVisitante } from "@/server/auth/session";
import { buscarEmpresas } from "@/server/queries/buscar-empresas";
import { buscarProfesionales } from "@/server/queries/buscar-profesionales";
import { listarHabilidades } from "@/server/queries/habilidades";
import { obtenerRutaPerfilPropio } from "@/server/queries/perfil";

export const dynamic = "force-dynamic";

export default async function Buscar({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [visitante, params] = await Promise.all([obtenerVisitante(), searchParams]);
  const filtros = filtrosDeParametros(params);
  const buscandoEmpresas = filtros.tipo === "empresas";

  // Solo se consulta lo de la pestaña en la que se está: la otra no se pinta.
  const [profesionales, empresas, habilidadesDisponibles, rutaPerfilPropio] = await Promise.all([
    buscandoEmpresas ? Promise.resolve(null) : buscarProfesionales({ visitante, filtros }),
    buscandoEmpresas ? buscarEmpresas(filtros) : Promise.resolve(null),
    buscandoEmpresas ? Promise.resolve([]) : listarHabilidades(filtros.sector),
    visitante.tipo === "usuario"
      ? obtenerRutaPerfilPropio(visitante.usuario)
      : Promise.resolve(null),
  ]);

  const ambito = filtros.sector ? estiloSector(filtros.sector).nombre : "todos los sectores";
  const exigidas = profesionales?.habilidadesExigidas.length ?? 0;

  // En móvil (columna flexible) el orden es: título, resultados, filtros. El
  // panel de filtros es alto, y dejarlo delante obligaría a recorrerlo entero
  // antes de ver si hay o no formadores, que es a lo que se viene. En
  // escritorio (rejilla) vuelve a su sitio, a la izquierda.
  return (
    <main className="mx-auto flex max-w-6xl flex-col px-4 py-6 pb-24 sm:px-6 lg:grid lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start lg:gap-6 lg:pb-6">
      <div className="order-1 lg:col-span-2">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          {buscandoEmpresas ? "Buscar empresas" : "Buscar formadores"}
        </h1>
        <p className="mt-1 text-slate-600">
          En <strong className="font-semibold text-slate-900">{ambito}</strong>
          {filtros.texto ? (
            <>
              , con el texto <strong className="font-semibold text-slate-900">«{filtros.texto}»</strong>
            </>
          ) : null}
          . El sector se cambia en la barra de arriba.
        </p>
        <div className="mt-4">
          <PestanasBusqueda filtros={filtros} />
        </div>

        <a
          href="#filtros"
          className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-brand-700 hover:underline lg:hidden"
        >
          Ir a los filtros
          {exigidas > 0 ? ` (${exigidas} ${exigidas === 1 ? "habilidad" : "habilidades"})` : null}
        </a>
      </div>

      <div id="filtros" className="order-3 mt-6 scroll-mt-20 lg:order-2 lg:mt-4 lg:sticky lg:top-20">
        {buscandoEmpresas ? (
          <FiltrosEmpresas filtros={filtros} />
        ) : (
          <FiltrosBusqueda
            filtros={filtros}
            habilidadesDisponibles={habilidadesDisponibles}
            habilidadesExigidas={profesionales!.habilidadesExigidas}
          />
        )}
      </div>

      <div className="order-2 mt-4 min-w-0 lg:order-3">
        {buscandoEmpresas ? (
          <ResultadosEmpresas resultado={empresas!} filtros={filtros} />
        ) : (
          <ResultadosBusqueda resultado={profesionales!} filtros={filtros} visitante={visitante} />
        )}
      </div>

      <BarraInferior rutaPerfilPropio={rutaPerfilPropio} />
    </main>
  );
}
