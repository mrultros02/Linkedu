"use client";

import { useActionState, useState } from "react";

import { Boton } from "@/components/ui/Boton";
import { Campo } from "@/components/ui/Campo";
import { SelectorSector } from "@/components/ui/SelectorSector";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { puedeVerificarse } from "@/lib/dominios";
import { ESTADO_INICIAL } from "@/schemas/cuentas";
import { guardarPerfilEmpresa } from "@/server/actions/perfil";
import type { EdicionEmpresa } from "@/server/queries/perfil-edicion";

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

export function FormularioEmpresa({
  edicion,
  correo,
}: {
  edicion: EdicionEmpresa;
  /** El correo de la cuenta: es lo que decide el distintivo junto con la web. */
  correo: string;
}) {
  const [estado, accion, guardando] = useActionState(guardarPerfilEmpresa, ESTADO_INICIAL);

  // Controlado por lo mismo que el formulario de profesional: React vacía los
  // campos no controlados al terminar una server action.
  const [nombre, setNombre] = useState(edicion.nombre);
  const [descripcion, setDescripcion] = useState(edicion.descripcion ?? "");
  const [web, setWeb] = useState(edicion.web);
  const [sectorIds, setSectorIds] = useState<string[]>(edicion.sectorIds);

  // Avisa ANTES de guardar si el cambio de web va a costar el distintivo
  // (docs/producto.md): el distintivo dice que el dominio del correo coincide
  // con la web, así que cambiar una de las dos cosas lo pone en duda.
  const perderaDistintivo = edicion.verificada && !puedeVerificarse(correo, web).verificable;

  const montaje = useMontajeTrasAccion(estado);

  return (
    <form key={montaje} action={accion} className="space-y-6" noValidate>
      <Tarjeta className="space-y-5">
        <h2 className="font-display text-lg font-semibold text-slate-900">Vuestro perfil</h2>

        <Campo
          etiqueta="Nombre de la empresa"
          name="nombre"
          value={nombre}
          onChange={(evento) => setNombre(evento.target.value)}
          maxLength={80}
          error={estado.campos?.nombre}
        />

        <div className="space-y-1.5">
          <label htmlFor="descripcion" className="block text-sm font-medium text-slate-700">
            Descripción
          </label>
          <textarea
            id="descripcion"
            name="descripcion"
            rows={4}
            maxLength={1000}
            value={descripcion}
            onChange={(evento) => setDescripcion(evento.target.value)}
            className="w-full resize-none rounded-lg border border-slate-300 bg-white p-3 text-base text-slate-900 placeholder:text-slate-400"
            placeholder="En qué formáis, a quién y con qué formato."
          />
          {estado.campos?.descripcion ? (
            <p className="text-sm text-error-700">{estado.campos.descripcion}</p>
          ) : null}
        </div>

        <Campo
          etiqueta="Web"
          name="web"
          value={web}
          onChange={(evento) => setWeb(evento.target.value)}
          ayuda={`El distintivo de verificación depende de que el dominio de vuestro correo (${correo}) coincida con esta web.`}
          maxLength={200}
          error={estado.campos?.web}
        />

        {perderaDistintivo ? (
          <p role="alert" className="rounded-xl border border-warning-700/20 bg-warning-50 p-3 text-sm text-warning-700">
            Con esa web, el dominio de vuestro correo deja de coincidir: al guardar se retirará el
            distintivo de verificación hasta que confirméis un correo del dominio nuevo.
          </p>
        ) : null}

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-slate-700">Sectores</legend>
          <p className="text-xs text-slate-500">
            En qué formáis. Decide a qué formadores veis y quién os ve a vosotros.
          </p>
          <div className="flex flex-wrap gap-2">
            {edicion.sectores.map((sector) => (
              <SelectorSector
                key={sector.id}
                sector={sector}
                name="sectorIds"
                tipo="checkbox"
                marcado={sectorIds.includes(sector.id)}
                onChange={(marcado) =>
                  setSectorIds((previos) =>
                    marcado ? [...previos, sector.id] : previos.filter((id) => id !== sector.id),
                  )
                }
              />
            ))}
          </div>
          {estado.campos?.sectorIds ? (
            <p className="text-sm text-error-700">{estado.campos.sectorIds}</p>
          ) : null}
        </fieldset>
      </Tarjeta>

      <div className="flex flex-wrap items-center gap-3">
        <Boton type="submit" disabled={guardando}>
          {guardando ? "Guardando…" : "Guardar cambios"}
        </Boton>
        {estado.ok && !estado.error ? (
          <p role="status" className="text-sm font-medium text-success-700">
            Cambios guardados.
          </p>
        ) : null}
        {estado.error ? (
          <p role="alert" className="text-sm text-slate-700">
            {estado.error}
          </p>
        ) : null}
      </div>
    </form>
  );
}
