"use client";

import { useActionState, useState } from "react";

import { Boton } from "@/components/ui/Boton";
import { Campo } from "@/components/ui/Campo";
import { SelectorSector } from "@/components/ui/SelectorSector";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { ESTADO_INICIAL } from "@/schemas/cuentas";
import { guardarPerfilProfesional } from "@/server/actions/perfil";
import type { EdicionProfesional } from "@/server/queries/perfil-edicion";

const NIVELES: { valor: string; etiqueta: string }[] = [
  { valor: "", etiqueta: "No la tengo" },
  { valor: "BASICO", etiqueta: "Básico" },
  { valor: "INTERMEDIO", etiqueta: "Intermedio" },
  { valor: "AVANZADO", etiqueta: "Avanzado" },
  { valor: "EXPERTO", etiqueta: "Experto" },
];

const VISIBILIDADES: { valor: string; etiqueta: string }[] = [
  { valor: "PUBLICO", etiqueta: "Público: lo ve cualquiera, también quien entra como invitado" },
  { valor: "SOLO_EMPRESAS_VERIFICADAS", etiqueta: "Solo empresas verificadas" },
  { valor: "PRIVADO", etiqueta: "Privado: no aparece en búsquedas ni sugerencias" },
];

const CAMPO_SELECT =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900";

// Los campos son controlados a propósito. React vacía los campos NO
// controlados de un formulario en cuanto termina una server action: al
// guardar, el formulario volvía a quedarse en blanco, y al fallar la
/**
 * React **vacía los campos del formulario** en cuanto termina una server
 * action, también los controlados: deja el DOM en blanco mientras el estado
 * de React sigue teniendo los valores buenos, así que al guardar, el
 * formulario parecía haberse borrado. Volver a montar el `<form>` con una
 * clave nueva lo redibuja a partir del estado, que es lo que de verdad se ha
 * guardado. Hace falta tanto al guardar bien como al fallar la validación,
 * para no perder lo que la persona acaba de escribir.
 *
 * Se ajusta durante el render, no en un efecto: es el patrón que React
 * documenta para reaccionar a un cambio de props, y evita el segundo pintado
 * que provocaría un `useEffect`.
 */
function useMontajeTrasAccion(estado: unknown): number {
  const [visto, setVisto] = useState(estado);
  const [montaje, setMontaje] = useState(0);

  if (estado !== visto) {
    setVisto(estado);
    setMontaje((numero) => numero + 1);
  }

  return montaje;
}

// validación se perdía lo que la persona acababa de escribir.
export function FormularioPerfilProfesional({ edicion }: { edicion: EdicionProfesional }) {
  const [estado, accion, guardando] = useActionState(guardarPerfilProfesional, ESTADO_INICIAL);

  const [titular, setTitular] = useState(edicion.titular);
  const [resumen, setResumen] = useState(edicion.resumen ?? "");
  const [ubicacion, setUbicacion] = useState(edicion.ubicacion ?? "");
  const [sectorId, setSectorId] = useState(edicion.sectorId);
  const [disponibilidad, setDisponibilidad] = useState(edicion.disponibilidad);
  const [visibilidad, setVisibilidad] = useState(edicion.visibilidad);
  const [niveles, setNiveles] = useState<Record<string, string>>(() =>
    Object.fromEntries(edicion.habilidades.map((h) => [h.id, h.nivel ?? ""])),
  );

  const montaje = useMontajeTrasAccion(estado);

  return (
    <form key={montaje} action={accion} className="space-y-4" noValidate>
      <Tarjeta className="space-y-5">
        <h2 className="font-display text-lg font-semibold text-slate-900">Tu perfil</h2>

        <Campo
          etiqueta="Titular"
          name="titular"
          value={titular}
          onChange={(evento) => setTitular(evento.target.value)}
          ayuda="A qué te dedicas, en una línea. Es lo que se lee junto a tu nombre."
          maxLength={120}
          error={estado.campos?.titular}
        />

        <div className="space-y-1.5">
          <label htmlFor="resumen" className="block text-sm font-medium text-slate-700">
            Resumen
          </label>
          <textarea
            id="resumen"
            name="resumen"
            rows={4}
            maxLength={1000}
            value={resumen}
            onChange={(evento) => setResumen(evento.target.value)}
            aria-describedby={estado.campos?.resumen ? "resumen-error" : undefined}
            className="w-full resize-none rounded-lg border border-slate-300 bg-white p-3 text-base text-slate-900 placeholder:text-slate-400"
            placeholder="Cuenta en qué formas, con qué empresas has trabajado o qué te gusta enseñar."
          />
          {estado.campos?.resumen ? (
            <p id="resumen-error" className="text-sm text-error-700">
              {estado.campos.resumen}
            </p>
          ) : null}
        </div>

        <Campo
          etiqueta="Ubicación"
          name="ubicacion"
          value={ubicacion}
          onChange={(evento) => setUbicacion(evento.target.value)}
          ayuda="Opcional. Por ejemplo: Valencia, España."
          maxLength={100}
          error={estado.campos?.ubicacion}
        />

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-slate-700">Sector</legend>
          <p className="text-xs text-slate-500">
            Tu sector decide qué ves en la portada y en qué búsquedas encajas.
          </p>
          <div className="flex flex-wrap gap-2">
            {edicion.sectores.map((sector) => (
              <SelectorSector
                key={sector.id}
                sector={sector}
                name="sectorId"
                tipo="radio"
                marcado={sector.id === sectorId}
                onChange={() => setSectorId(sector.id)}
              />
            ))}
          </div>
          {estado.campos?.sectorId ? (
            <p className="text-sm text-error-700">{estado.campos.sectorId}</p>
          ) : null}
        </fieldset>

        <div className="space-y-1.5">
          <label htmlFor="disponibilidad" className="block text-sm font-medium text-slate-700">
            Disponibilidad
          </label>
          <select
            id="disponibilidad"
            name="disponibilidad"
            value={disponibilidad}
            onChange={(evento) => setDisponibilidad(evento.target.value)}
            className={CAMPO_SELECT}
          >
            <option value="DISPONIBLE">Disponible para formar</option>
            <option value="NO_DISPONIBLE">No disponible ahora mismo</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="visibilidad" className="block text-sm font-medium text-slate-700">
            Quién puede ver tu perfil
          </label>
          <p id="visibilidad-ayuda" className="text-xs text-slate-500">
            Un perfil privado no sale en la búsqueda ni en las sugerencias de nadie.
          </p>
          <select
            id="visibilidad"
            name="visibilidad"
            value={visibilidad}
            onChange={(evento) => setVisibilidad(evento.target.value)}
            aria-describedby="visibilidad-ayuda"
            className={CAMPO_SELECT}
          >
            {VISIBILIDADES.map((opcion) => (
              <option key={opcion.valor} value={opcion.valor}>
                {opcion.etiqueta}
              </option>
            ))}
          </select>
        </div>
      </Tarjeta>

      <Tarjeta className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">Tus habilidades</h2>
          <p className="mt-1 text-sm text-slate-600">
            Son las que deciden tu porcentaje de encaje con lo que buscan las empresas. Se eligen de
            una lista cerrada, no se escriben.
          </p>
        </div>

        <ul className="space-y-3">
          {edicion.habilidades.map((habilidad) => (
            <li key={habilidad.id} className="flex flex-wrap items-center justify-between gap-2">
              <input type="hidden" name="habilidadMostrada" value={habilidad.id} />
              <label
                htmlFor={`nivel-${habilidad.id}`}
                className="font-mono text-sm text-slate-900"
              >
                {habilidad.nombre}
              </label>
              <select
                id={`nivel-${habilidad.id}`}
                name={`nivel-${habilidad.id}`}
                value={niveles[habilidad.id] ?? ""}
                onChange={(evento) =>
                  setNiveles((previos) => ({ ...previos, [habilidad.id]: evento.target.value }))
                }
                className="min-h-11 rounded-lg border border-slate-300 bg-white px-2 py-2 text-base text-slate-700"
              >
                {NIVELES.map((nivel) => (
                  <option key={nivel.valor} value={nivel.valor}>
                    {nivel.etiqueta}
                  </option>
                ))}
              </select>
            </li>
          ))}
        </ul>

        <p className="text-xs text-slate-500">
          Si cambias de sector, estas habilidades se quedan como están hasta que las quites a mano;
          al guardar verás además las del sector nuevo.
        </p>
      </Tarjeta>

      <div className="flex flex-wrap items-center gap-3">
        <Boton type="submit" disabled={guardando}>
          {guardando ? "Guardando…" : "Guardar cambios"}
        </Boton>
        {estado.ok ? (
          <p role="status" className="text-sm font-medium text-success-700">
            Cambios guardados.
          </p>
        ) : null}
        {estado.error ? (
          <p role="alert" className="text-sm text-error-700">
            {estado.error}
          </p>
        ) : null}
      </div>
    </form>
  );
}
