// Búsqueda de profesionales por sector y habilidades, ordenada por encaje
// (docs/producto.md). El encaje NO se guarda: se calcula aquí al consultar con
// `calcularEncaje`, el mismo cálculo que usan el feed y las sugerencias, para
// que el porcentaje no pueda contradecirse de una pantalla a otra.
import { calcularEncaje, compararPorEncaje, type Encaje } from "@/lib/encaje";
import type { FiltrosBusqueda } from "@/lib/filtros-busqueda";
import type { Visitante } from "@/server/auth/session";
import { db } from "@/server/db";
import { resolverHabilidades, type HabilidadExigida } from "@/server/queries/habilidades";
import { accesoDelVisitante } from "@/server/queries/visibilidad";

/**
 * Cuántos perfiles se traen para puntuar. El encaje no se puede ordenar en SQL
 * (no está guardado), así que se puntúa en memoria: igual que el feed con su
 * `VENTANA.maximo`. Con los datos iniciales (12 profesionales) no se roza; si
 * algún día se rozara, el resultado lo avisa con `topeAlcanzado`.
 */
export const TOPE_PERFILES = 200;

export const POR_PAGINA = 20;

export type HabilidadDeResultado = { id: string; nombre: string; nivel: string };

export type ProfesionalEncontrado = {
  /** Id de PerfilProfesional: es lo que enlaza a /perfil/[id]. */
  id: string;
  /** Id de la cuenta: es a quien se le escribe (la mensajería va por User). */
  userId: string;
  nombre: string;
  foto: string | null;
  titular: string;
  ubicacion: string | null;
  sector: { codigo: string; nombre: string };
  disponibilidad: string;
  habilidades: HabilidadDeResultado[];
  encaje: Encaje;
};

export type ResultadoBusquedaProfesionales = {
  profesionales: ProfesionalEncontrado[];
  pagina: number;
  totalPaginas: number;
  total: number;
  /** Las exigidas de verdad: los códigos inventados de la URL ya están fuera. */
  habilidadesExigidas: HabilidadExigida[];
  /** Cuántos quedaron fuera solo por el filtro de encaje mínimo. */
  descartadosPorEncaje: number;
  /** Se llegó al tope de perfiles puntuados: puede haber más sin mirar. */
  topeAlcanzado: boolean;
  /**
   * Si quien busca puede escribir a cualquiera de los resultados sin más
   * requisitos: solo una empresa verificada (docs/producto.md). Se resuelve
   * una vez para toda la lista, no una consulta por ficha.
   */
  puedeEscribirATodos: boolean;
};

export async function buscarProfesionales(opciones: {
  visitante: Visitante;
  filtros: FiltrosBusqueda;
}): Promise<ResultadoBusquedaProfesionales> {
  const { visitante, filtros } = opciones;

  const [habilidadesExigidas, acceso] = await Promise.all([
    resolverHabilidades(filtros.habilidades),
    accesoDelVisitante(visitante),
  ]);

  // Quien busca no se encuentra a sí mismo: en el flujo principal busca una
  // empresa, y a un profesional su propia ficha solo le estorba.
  const propioUserId = visitante.tipo === "usuario" ? visitante.usuario.id : null;

  const filas = await db.perfilProfesional.findMany({
    where: {
      visibilidad: { in: acceso.visibilidades },
      ...(filtros.sector ? { sector: { codigo: filtros.sector } } : {}),
      ...(propioUserId ? { userId: { not: propioUserId } } : {}),
      // El texto libre busca por nombre y titular (decisión de producto): las
      // habilidades se piden con sus casillas, que es lo que alimenta el encaje.
      ...(filtros.texto
        ? {
            OR: [
              { titular: { contains: filtros.texto, mode: "insensitive" as const } },
              { user: { name: { contains: filtros.texto, mode: "insensitive" as const } } },
            ],
          }
        : {}),
    },
    take: TOPE_PERFILES,
    orderBy: { user: { name: "asc" } },
    select: {
      id: true,
      userId: true,
      titular: true,
      ubicacion: true,
      foto: true,
      disponibilidad: true,
      sector: { select: { codigo: true, nombre: true } },
      user: { select: { name: true, image: true } },
      // Sin `take`: el encaje compara contra TODAS sus habilidades. Acotarlas
      // aquí daría un porcentaje falso, que es justo lo que no puede pasar.
      habilidades: {
        orderBy: { habilidad: { nombre: "asc" } },
        select: { nivel: true, habilidad: { select: { id: true, nombre: true } } },
      },
    },
  });

  const encontrados: ProfesionalEncontrado[] = filas.map((fila) => ({
    id: fila.id,
    userId: fila.userId,
    nombre: fila.user.name,
    foto: fila.foto ?? fila.user.image,
    titular: fila.titular,
    ubicacion: fila.ubicacion,
    sector: fila.sector,
    disponibilidad: fila.disponibilidad,
    habilidades: fila.habilidades.map((h) => ({
      id: h.habilidad.id,
      nombre: h.habilidad.nombre,
      nivel: h.nivel,
    })),
    encaje: calcularEncaje(
      habilidadesExigidas,
      fila.habilidades.map((h) => h.habilidad),
    ),
  }));

  // El filtro de encaje mínimo solo puede actuar si se exigió alguna
  // habilidad: sin exigencias no hay porcentaje que comparar.
  const filtrados =
    filtros.encajeMinimo > 0
      ? encontrados.filter((p) => (p.encaje.porcentaje ?? 0) >= filtros.encajeMinimo)
      : encontrados;

  filtrados.sort(compararPorEncaje);

  const total = filtrados.length;
  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  const pagina = Math.min(Math.max(1, filtros.pagina), totalPaginas);
  const inicio = (pagina - 1) * POR_PAGINA;

  return {
    profesionales: filtrados.slice(inicio, inicio + POR_PAGINA),
    pagina,
    totalPaginas,
    total,
    habilidadesExigidas,
    descartadosPorEncaje: encontrados.length - filtrados.length,
    topeAlcanzado: filas.length === TOPE_PERFILES,
    puedeEscribirATodos: acceso.empresaVerificada,
  };
}
