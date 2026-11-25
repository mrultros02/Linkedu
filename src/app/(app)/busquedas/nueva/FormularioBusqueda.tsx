"use client";

import { useActionState, useState } from "react";

import { Boton } from "@/components/ui/Boton";
import { Campo } from "@/components/ui/Campo";
import { SelectorSector } from "@/components/ui/SelectorSector";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { MODALIDADES, nombreModalidad } from "@/lib/modalidades";
import {
  MAX_DESCRIPCION_BUSQUEDA,
  MAX_HABILIDADES_BUSQUEDA,
  MAX_TITULO_BUSQUEDA,
} from "@/schemas/busquedas";
import { ESTADO_INICIAL } from "@/schemas/cuentas";
import { publicarBusqueda } from "@/server/actions/busquedas";
import type { SectorConHabilidades } from "@/server/queries/busqueda-nueva";

/**
 * React vacía los campos del formulario al terminar una server action, también
 * los controlados. Volver a montar el `<form>` con una clave nueva lo redibuja
 * a partir del estado de React, que es lo que de verdad se ha escrito. Mismo
 * patrón y mismo motivo que en la edición de perfil, donde está explicado
 * entero (`src/app/(app)/editar-perfil/FormularioEmpresa.tsx`).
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

export function FormularioBusqueda({ sectores }: { sectores: SectorConHabilidades[] }) {
  const [estado, accion, publicando] = useActionState(publicarBusqueda, ESTADO_INICIAL);

  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [modalidad, setModalidad] = useState<string>("");
  const [sectorId, setSectorId] = useState(sectores[0].id);
  const [habilidadIds, setHabilidadIds] = useState<string[]>([]);

  const montaje = useMontajeTrasAccion(estado);

  // Las habilidades son las del sector elegido: una búsqueda de Cloud no
  // puede exigir OSCP. Al cambiar de sector se sueltan las que ya no valen,
  // en vez de mandarlas y que el servidor las rechace.
  const sector = sectores.find((s) => s.id === sectorId) ?? sectores[0];
  const marcadas = habilidadIds.filter((id) => sector.habilidades.some((h) => h.id === id));
  const alTope = marcadas.length >= MAX_HABILIDADES_BUSQUEDA;

  return (
    <form key={montaje} action={accion} className="space-y-6" noValidate>
      <Tarjeta className="space-y-5">
        <Campo
          etiqueta="Qué buscas"
          name="titulo"
          value={titulo}
          onChange={(evento) => setTitulo(evento.target.value)}
          maxLength={MAX_TITULO_BUSQUEDA}
          placeholder="Formador de Kubernetes en producción"
          error={estado.campos?.titulo}
        />

        <div className="space-y-1.5">
          <label htmlFor="descripcion" className="block text-sm font-medium text-slate-700">
            Detalles
          </label>
          <p id="descripcion-ayuda" className="text-xs text-slate-500">
            Qué hay que hacer, para quién y con qué dedicación. Es también el texto que se ve en la
            portada.
          </p>
          <textarea
            id="descripcion"
            name="descripcion"
            rows={6}
            maxLength={MAX_DESCRIPCION_BUSQUEDA}
            value={descripcion}
            onChange={(evento) => setDescripcion(evento.target.value)}
            aria-invalid={estado.campos?.descripcion ? true : undefined}
            aria-describedby={
              estado.campos?.descripcion ? "descripcion-ayuda descripcion-error" : "descripcion-ayuda"
            }
            className={`w-full resize-none rounded-lg border bg-white p-3 text-base text-slate-900 shadow-inner placeholder:text-slate-400 ${
              estado.campos?.descripcion ? "border-error-700" : "border-slate-300"
            }`}
            placeholder="Dos tardes a la semana, grupos de 12 personas, nivel intermedio."
          />
          {estado.campos?.descripcion ? (
            <p id="descripcion-error" className="text-sm text-error-700">
              {estado.campos.descripcion}
            </p>
          ) : null}
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-slate-700">Modalidad</legend>
          <p className="text-xs text-slate-500">
            La decides tú al publicar la búsqueda, no el formador.
          </p>
          <div className="flex flex-wrap gap-2">
            {MODALIDADES.map((codigo) => (
              <label key={codigo} className="cursor-pointer">
                <input
                  type="radio"
                  name="modalidad"
                  value={codigo}
                  checked={modalidad === codigo}
                  onChange={() => setModalidad(codigo)}
                  className="peer sr-only"
                />
                <span className="inline-flex min-h-11 items-center rounded-full border-2 border-transparent bg-slate-100 px-4 py-1.5 text-sm font-medium text-slate-700 peer-checked:border-slate-500 peer-checked:bg-white peer-checked:font-semibold peer-checked:text-slate-900 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-600 peer-focus-visible:ring-offset-2">
                  {nombreModalidad(codigo)}
                </span>
              </label>
            ))}
          </div>
          {estado.campos?.modalidad ? (
            <p className="text-sm text-error-700">{estado.campos.modalidad}</p>
          ) : null}
        </fieldset>

        {/* Una sola empresa puede tener varios sectores; si solo tiene uno no
            hay nada que elegir, así que se dice cuál es y no se pregunta. */}
        {sectores.length > 1 ? (
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-slate-700">Sector</legend>
            <p className="text-xs text-slate-500">Decide qué formadores ven esta búsqueda.</p>
            <div className="flex flex-wrap gap-2">
              {sectores.map((candidato) => (
                <SelectorSector
                  key={candidato.id}
                  sector={candidato}
                  name="sectorId"
                  tipo="radio"
                  marcado={sectorId === candidato.id}
                  onChange={() => setSectorId(candidato.id)}
                />
              ))}
            </div>
            {estado.campos?.sectorId ? (
              <p className="text-sm text-error-700">{estado.campos.sectorId}</p>
            ) : null}
          </fieldset>
        ) : (
          <>
            <input type="hidden" name="sectorId" value={sectorId} />
            <p className="text-sm text-slate-600">
              Sector: <span className="font-medium text-slate-900">{sector.nombre}</span>. La verán
              los formadores de ese sector.
            </p>
          </>
        )}

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-slate-700">
            Habilidades que exiges ({marcadas.length} de {MAX_HABILIDADES_BUSQUEDA})
          </legend>
          <p className="text-xs text-slate-500">
            Son las que calculan el encaje: a cada formador se le dirá cuántas de estas tiene y
            cuáles le faltan. De {sector.nombre}, entre 1 y {MAX_HABILIDADES_BUSQUEDA}.
          </p>
          <ul className="flex flex-wrap gap-2">
            {sector.habilidades.map((habilidad) => {
              const marcada = marcadas.includes(habilidad.id);
              return (
                <li key={habilidad.id}>
                  <label
                    className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 ${
                      !marcada && alTope ? "cursor-not-allowed opacity-50" : "cursor-pointer"
                    }`}
                  >
                    <input
                      type="checkbox"
                      name="habilidadIds"
                      value={habilidad.id}
                      checked={marcada}
                      // Al tope, las no marcadas se desactivan: es más claro
                      // que dejar marcar la novena y que el servidor la
                      // rechace después de escribirlo todo.
                      disabled={!marcada && alTope}
                      onChange={(evento) =>
                        setHabilidadIds((previas) =>
                          evento.target.checked
                            ? [...previas, habilidad.id]
                            : previas.filter((id) => id !== habilidad.id),
                        )
                      }
                      className="peer size-4 shrink-0 accent-brand-700"
                    />
                    <span className="font-mono text-sm text-slate-700 peer-checked:font-semibold peer-checked:text-slate-900">
                      {habilidad.nombre}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
          {estado.campos?.habilidadIds ? (
            <p className="text-sm text-error-700">{estado.campos.habilidadIds}</p>
          ) : null}
        </fieldset>
      </Tarjeta>

      <div className="flex flex-wrap items-center gap-3">
        <Boton type="submit" disabled={publicando}>
          {publicando ? "Publicando…" : "Publicar búsqueda"}
        </Boton>
        {estado.error ? (
          <p role="alert" className="text-sm text-slate-700">
            {estado.error}
          </p>
        ) : null}
      </div>
    </form>
  );
}
