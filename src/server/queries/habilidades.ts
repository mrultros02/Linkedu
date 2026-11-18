// Lectura de la taxonomía de habilidades. Sin permisos: es información pública
// y controlada (nunca texto libre), la misma que alimenta los filtros de la
// búsqueda y el cálculo de encaje.
import type { HabilidadBasica } from "@/lib/encaje";
import type { CodigoSector } from "@/lib/sectores";
import { db } from "@/server/db";

export type HabilidadDisponible = { id: string; codigo: string; nombre: string };

/**
 * Habilidades que se pueden exigir en la búsqueda. Con un sector elegido, solo
 * las suyas (6 o 7, una lista manejable); sin sector, las 26 en una sola lista
 * alfabética. No se agrupa por sector a propósito: `linux` pertenece a dos
 * sectores y saldría dos veces, con dos casillas para la misma habilidad.
 */
export async function listarHabilidades(sector: CodigoSector | null): Promise<HabilidadDisponible[]> {
  return db.habilidad.findMany({
    where: sector ? { sectores: { some: { sector: { codigo: sector } } } } : {},
    select: { id: true, codigo: true, nombre: true },
    orderBy: { nombre: "asc" },
  });
}

/** Habilidad exigida en la búsqueda: lleva `codigo` porque es lo que viaja en la URL. */
export type HabilidadExigida = HabilidadBasica & { codigo: string };

/**
 * Traduce los códigos que vienen de la URL a habilidades reales. Es lo que
 * impide que un `?habilidad=inventada` cuente como exigida y hunda el encaje
 * de todo el mundo: el denominador son siempre habilidades de la taxonomía.
 */
export async function resolverHabilidades(codigos: string[]): Promise<HabilidadExigida[]> {
  if (codigos.length === 0) return [];
  return db.habilidad.findMany({
    where: { codigo: { in: codigos } },
    select: { id: true, codigo: true, nombre: true },
    orderBy: { nombre: "asc" },
  });
}
