import Link from "next/link";

import { Avatar } from "@/components/ui/Avatar";
import { Boton } from "@/components/ui/Boton";
import { DistintivoVerificado } from "@/components/ui/DistintivoVerificado";
import { EtiquetaSector } from "@/components/ui/EtiquetaSector";
import { BarraEncaje } from "@/components/ui/IndicadorEncaje";
import { Tarjeta } from "@/components/ui/Tarjeta";
import type { Sugerencias } from "@/server/queries/sugerencias";
import { enviarSolicitudConexion, seguirEmpresa } from "@/server/actions/relaciones";

// Parte baja de la columna derecha: sugerencias del sector propio
// (docs/producto.md). El bloque 1 (búsquedas en las que encajo) es el
// diferenciador del producto y va primero; los otros dos son listas sencillas.
//
// Una cuenta de empresa ve las mismas listas SIN botones (`conAcciones`):
// conectar y seguir son acciones de profesional. Su acción natural sobre un
// formador —escribirle— llega con la mensajería.
export function ColumnaSugerencias({ sugerencias }: { sugerencias: Sugerencias }) {
  const sinSugerencias =
    sugerencias.busquedas.length === 0 && sugerencias.formadores.length === 0 && sugerencias.empresas.length === 0;

  if (sinSugerencias) {
    return (
      <Tarjeta>
        <p className="text-sm text-slate-600">
          Todavía no hay nadie más de tu sector que sugerirte. Aparecerán aquí en cuanto se
          registren.
        </p>
      </Tarjeta>
    );
  }

  return (
    <div className="space-y-4">
      {sugerencias.busquedas.length > 0 ? (
        <Tarjeta className="space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-900">Búsquedas en las que encajas</h2>
          <ul className="space-y-3">
            {sugerencias.busquedas.map((busqueda) => (
              <li key={busqueda.id} className="space-y-1.5">
                <p className="text-sm font-medium text-slate-900">{busqueda.titulo}</p>
                <p className="text-xs text-slate-500">{busqueda.empresaNombre}</p>
                {busqueda.porcentaje !== null ? (
                  <BarraEncaje porcentaje={busqueda.porcentaje} tamano="fino" />
                ) : null}
              </li>
            ))}
          </ul>
        </Tarjeta>
      ) : null}

      {sugerencias.formadores.length > 0 ? (
        <Tarjeta className="space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-900">Formadores de tu sector</h2>
          <ul className="space-y-3">
            {sugerencias.formadores.map((formador) => (
              <li key={formador.perfilProfesionalId} className="flex items-center gap-2">
                <Link
                  href={`/perfil/${formador.perfilProfesionalId}`}
                  className="flex min-w-0 flex-1 items-center gap-2 rounded-lg focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                >
                  <Avatar nombre={formador.nombre} foto={formador.foto} sector={formador.sectorCodigo} tamano="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900 hover:underline">{formador.nombre}</p>
                    <p className="truncate text-xs text-slate-500">{formador.titular}</p>
                  </div>
                </Link>
                {sugerencias.conAcciones ? (
                  <form action={enviarSolicitudConexion}>
                    <input type="hidden" name="perfilProfesionalId" value={formador.perfilProfesionalId} />
                    <Boton type="submit" variante="secundario" className="px-2.5 py-1 text-xs">
                      Conectar
                    </Boton>
                  </form>
                ) : null}
              </li>
            ))}
          </ul>
        </Tarjeta>
      ) : null}

      {sugerencias.empresas.length > 0 ? (
        <Tarjeta className="space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-900">Empresas de tu sector</h2>
          <ul className="space-y-3">
            {sugerencias.empresas.map((empresa) => (
              <li key={empresa.id} className="flex items-center gap-2">
                <Link
                  href={`/empresa/${empresa.id}`}
                  className="flex min-w-0 flex-1 items-center gap-2 rounded-lg focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                >
                  <Avatar nombre={empresa.nombre} foto={empresa.foto} sector={empresa.sectorCodigo} tamano="sm" tipo="empresa" />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1 truncate text-sm font-medium text-slate-900 hover:underline">
                      {empresa.nombre}
                      {empresa.verificada ? <DistintivoVerificado /> : null}
                    </p>
                    {empresa.sectorCodigo ? <EtiquetaSector codigo={empresa.sectorCodigo} /> : null}
                  </div>
                </Link>
                {sugerencias.conAcciones ? (
                  <form action={seguirEmpresa}>
                    <input type="hidden" name="empresaId" value={empresa.id} />
                    <Boton type="submit" variante="secundario" className="px-2.5 py-1 text-xs">
                      Seguir
                    </Boton>
                  </form>
                ) : null}
              </li>
            ))}
          </ul>
        </Tarjeta>
      ) : null}
    </div>
  );
}
