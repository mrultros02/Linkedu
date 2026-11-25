// Lo que necesita el formulario de "publicar una búsqueda": los sectores de mi
// empresa y, por cada uno, sus habilidades.
//
// Se devuelven las habilidades de cada sector juntas, no las del sector
// elegido, para que cambiar de sector en el formulario no tenga que ir al
// servidor. Son 6 o 7 por sector: cabe de sobra.
import type { CodigoSector } from "@/lib/sectores";
import type { UsuarioSesion } from "@/server/auth/session";
import { db } from "@/server/db";
import { listarHabilidades, type HabilidadDisponible } from "@/server/queries/habilidades";

export type SectorConHabilidades = {
  id: string;
  codigo: string;
  nombre: string;
  habilidades: HabilidadDisponible[];
};

export type OpcionesBusqueda = {
  empresaId: string;
  /** Los sectores de la empresa, nunca los cuatro: solo busca en lo suyo. */
  sectores: SectorConHabilidades[];
};

/**
 * Null si la cuenta no tiene empresa. Una lista de sectores vacía es posible
 * (una empresa que se quedó sin sectores al editar su perfil) y la pantalla
 * tiene que saber decirlo, así que no se confunde con el null.
 */
export async function obtenerOpcionesDeBusqueda(
  usuario: UsuarioSesion,
): Promise<OpcionesBusqueda | null> {
  const empresa = await db.empresa.findUnique({
    where: { userId: usuario.id },
    select: {
      id: true,
      sectores: {
        select: { sector: { select: { id: true, codigo: true, nombre: true } } },
        orderBy: { sectorId: "asc" },
      },
    },
  });
  if (!empresa) return null;

  const sectores = await Promise.all(
    empresa.sectores.map(async ({ sector }) => ({
      ...sector,
      habilidades: await listarHabilidades(sector.codigo as CodigoSector),
    })),
  );

  return { empresaId: empresa.id, sectores };
}
