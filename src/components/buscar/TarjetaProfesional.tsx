import Link from "next/link";

import { Avatar } from "@/components/ui/Avatar";
import { BotonEnlace } from "@/components/ui/Boton";
import { EtiquetaHabilidad } from "@/components/ui/EtiquetaHabilidad";
import { EtiquetaSector } from "@/components/ui/EtiquetaSector";
import { IndicadorEncaje } from "@/components/ui/IndicadorEncaje";
import { Tarjeta } from "@/components/ui/Tarjeta";
import type { ProfesionalEncontrado } from "@/server/queries/buscar-profesionales";

// Un resultado de la búsqueda. Quien mira es casi siempre una empresa, así que
// el encaje se escribe en tercera persona ("encaja al 80 %, le falta
// Terraform"), con el mismo componente y el mismo cálculo que el feed.
//
// No hay botón "Escribir": la mensajería todavía no existe como pantalla
// (docs/estado.md) y un enlace a una pantalla que da 404 es peor que su
// ausencia. Se añade aquí al construirla.

// Cuántas habilidades se muestran cuando no se ha exigido ninguna: sin
// exigencias no hay encaje que contar, así que la ficha enseña con qué cuenta.
const HABILIDADES_VISIBLES = 6;

const DISPONIBILIDAD: Record<string, { texto: string; clases: string }> = {
  DISPONIBLE: { texto: "Disponible", clases: "bg-success-50 text-success-700" },
  NO_DISPONIBLE: { texto: "No disponible", clases: "bg-slate-100 text-slate-600" },
};

export function TarjetaProfesional({ profesional }: { profesional: ProfesionalEncontrado }) {
  const ruta = `/perfil/${profesional.id}`;
  const disponibilidad = DISPONIBILIDAD[profesional.disponibilidad];
  const restantes = profesional.habilidades.length - HABILIDADES_VISIBLES;

  return (
    <Tarjeta className="space-y-3">
      <div className="flex items-start gap-3">
        {/* Mismo tamaño de avatar que la tarjeta del feed (`md`): son dos
            tarjetas del mismo peso, y una ficha de resultado no es una fila
            de lista apretada. Sin enlazar: el nombre y "Ver perfil" ya llevan
            al perfil, y un tercer enlace al mismo sitio solo añade paradas de
            tabulador. */}
        <Avatar
          nombre={profesional.nombre}
          foto={profesional.foto}
          sector={profesional.sector.codigo}
        />
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg font-semibold text-slate-900">
            <Link href={ruta} className="hover:underline">
              {profesional.nombre}
            </Link>
          </h3>
          <p className="text-sm text-slate-600">{profesional.titular}</p>
          <div className="flex flex-wrap items-center gap-2 pt-1.5">
            <EtiquetaSector codigo={profesional.sector.codigo} nombre={profesional.sector.nombre} />
            {disponibilidad ? (
              <span
                className={`${disponibilidad.clases} rounded-full px-2 py-0.5 text-xs font-medium`}
              >
                {disponibilidad.texto}
              </span>
            ) : null}
            {profesional.ubicacion ? (
              <span className="text-xs text-slate-600">{profesional.ubicacion}</span>
            ) : null}
          </div>
        </div>
      </div>

      {profesional.encaje.porcentaje !== null ? (
        <IndicadorEncaje encaje={profesional.encaje} variante="expandido" voz="tercera" />
      ) : profesional.habilidades.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {profesional.habilidades.slice(0, HABILIDADES_VISIBLES).map((habilidad) => (
            <EtiquetaHabilidad key={habilidad.id} nombre={habilidad.nombre} nivel={habilidad.nivel} />
          ))}
          {restantes > 0 ? (
            <li className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-sm text-slate-600">
              +{restantes}
            </li>
          ) : null}
        </ul>
      ) : null}

      <div className="flex justify-end">
        <BotonEnlace href={ruta} variante="secundario">
          Ver perfil
        </BotonEnlace>
      </div>
    </Tarjeta>
  );
}
