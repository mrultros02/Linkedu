// Lectura de la taxonomía de sectores. Sin permisos: es información pública
// que necesitan tanto el registro como el feed.
import { db } from "@/server/db";

export type SectorDisponible = {
  id: string;
  codigo: string;
  nombre: string;
};

export async function listarSectores(): Promise<SectorDisponible[]> {
  return db.sector.findMany({
    select: { id: true, codigo: true, nombre: true },
    orderBy: { nombre: "asc" },
  });
}
