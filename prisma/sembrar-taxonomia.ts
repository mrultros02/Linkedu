// Lógica compartida para sembrar sectores y habilidades: la usan tanto
// `seed.ts` (datos de demostración completos) como `seed-taxonomia.ts` (solo
// esto, seguro de ejecutar contra cualquier base). Vivir en un solo sitio
// evita que las dos versiones de la taxonomía se desincronicen.
import type { PrismaClient } from "../src/generated/prisma/client";

import { HABILIDADES, SECTORES } from "./datos/taxonomia";

export async function sembrarTaxonomia(db: PrismaClient) {
  for (const sector of SECTORES) {
    await db.sector.upsert({
      where: { codigo: sector.codigo },
      update: { nombre: sector.nombre, color: sector.color },
      create: sector,
    });
  }
  const sectorIdPorCodigo = new Map((await db.sector.findMany()).map((s) => [s.codigo, s.id]));
  console.log(`Sectores: ${SECTORES.length}`);

  for (const h of HABILIDADES) {
    await db.habilidad.upsert({
      where: { codigo: h.codigo },
      update: { nombre: h.nombre },
      create: { codigo: h.codigo, nombre: h.nombre },
    });
  }
  const habilidadIdPorCodigo = new Map((await db.habilidad.findMany()).map((h) => [h.codigo, h.id]));
  for (const h of HABILIDADES) {
    for (const codigoSector of h.sectores) {
      const habilidadId = habilidadIdPorCodigo.get(h.codigo)!;
      const sectorId = sectorIdPorCodigo.get(codigoSector)!;
      await db.habilidadSector.upsert({
        where: { habilidadId_sectorId: { habilidadId, sectorId } },
        update: {},
        create: { habilidadId, sectorId },
      });
    }
  }
  console.log(`Habilidades: ${HABILIDADES.length}`);

  return { sectorIdPorCodigo, habilidadIdPorCodigo };
}
