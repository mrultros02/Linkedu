import { Boton } from "@/components/ui/Boton";
import { EtiquetaSector } from "@/components/ui/EtiquetaSector";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { nombreModalidad } from "@/lib/modalidades";
import { cerrarBusqueda } from "@/server/actions/busquedas";
import type { BusquedaDeEmpresa } from "@/server/queries/postulaciones";

/**
 * Cerrar va detrás de un desplegable, no de un botón suelto: no se puede
 * deshacer (`docs/producto.md`: las decisiones sobre postulaciones se deshacen
 * "mientras no cierre la búsqueda"), y un clic perdido no debería ser capaz de
 * hacerlo. Sin JavaScript: `<details>` es HTML normal.
 */
function Cerrar({ busquedaId }: { busquedaId: string }) {
  return (
    <details className="border-t border-slate-100 pt-3">
      <summary className="cursor-pointer text-sm font-medium text-slate-700">
        Cerrar esta búsqueda
      </summary>
      <div className="mt-2 space-y-2">
        <p className="text-sm text-slate-600">
          Dejará de aparecer en la portada y en tu perfil, y nadie podrá postularse. Las
          postulaciones que ya tienes se quedan como están, pero no podrás cambiar lo que hayas
          decidido. No se puede reabrir.
        </p>
        <form action={cerrarBusqueda}>
          <input type="hidden" name="busquedaId" value={busquedaId} />
          <Boton type="submit" variante="secundario">
            Cerrar la búsqueda
          </Boton>
        </form>
      </div>
    </details>
  );
}

// Qué pide esta búsqueda. Las habilidades exigidas se repiten aquí a
// propósito: son el denominador de todos los porcentajes de abajo, y sin
// verlas el "encaja al 67 %" no se puede interpretar.
export function CabeceraBusqueda({ busqueda }: { busqueda: BusquedaDeEmpresa }) {
  return (
    <Tarjeta className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <EtiquetaSector codigo={busqueda.sector.codigo} nombre={busqueda.sector.nombre} />
        {busqueda.modalidad ? (
          <span className="text-xs font-medium uppercase tracking-wide text-slate-600">
            {nombreModalidad(busqueda.modalidad)}
          </span>
        ) : null}
        {busqueda.estado !== "ABIERTA" ? (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
            Cerrada
          </span>
        ) : null}
      </div>

      <p className="whitespace-pre-wrap text-slate-700">{busqueda.descripcion}</p>

      {busqueda.habilidades.length > 0 ? (
        <div className="space-y-1.5">
          <h2 className="text-sm font-medium text-slate-700">
            {busqueda.habilidades.length === 1
              ? "Habilidad exigida"
              : `Habilidades exigidas (${busqueda.habilidades.length})`}
          </h2>
          <ul className="flex flex-wrap gap-2">
            {busqueda.habilidades.map((habilidad) => (
              <li
                key={habilidad.id}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 font-mono text-sm text-slate-700"
              >
                {habilidad.nombre}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-sm text-slate-600">
          Esta búsqueda no exige ninguna habilidad, así que no hay porcentaje de encaje que
          calcular: las postulaciones salen por orden alfabético.
        </p>
      )}

      {busqueda.estado === "ABIERTA" ? <Cerrar busquedaId={busqueda.id} /> : null}
    </Tarjeta>
  );
}
